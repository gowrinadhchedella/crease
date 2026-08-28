-- Allow scoring against a free-text "guest" name (no Crease account) for the
-- striker/non-striker/bowler role on any delivery, alongside the existing
-- registered-account path. Guests won't show up in that person's own match
-- history/stats since there's no account to attach the event to, but they
-- score and display normally on this match's scorecard.

alter table public.match_delivery_events
  add column if not exists striker_name text,
  add column if not exists non_striker_name text,
  add column if not exists bowler_name text;

alter table public.batting_entries
  alter column user_id drop not null,
  add column if not exists guest_name text,
  add constraint batting_entries_user_or_guest check (user_id is not null or guest_name is not null);

alter table public.bowling_entries
  alter column user_id drop not null,
  add column if not exists guest_name text,
  add constraint bowling_entries_user_or_guest check (user_id is not null or guest_name is not null);

-- record_delivery_event: appends p_*_name params (defaulted) to the existing
-- signature — this replaces the same function object, it does not create a
-- new overload, so no re-grant is strictly needed, but one is included for
-- clarity and to match this file's existing convention.
create or replace function public.record_delivery_event(
  p_match_id uuid,
  p_event_type delivery_event_type,
  p_runs integer,
  p_extras integer default 0,
  p_dismissal_type text default null,
  p_dismissed_player text default null,
  p_striker_id uuid default null,
  p_non_striker_id uuid default null,
  p_bowler_id uuid default null,
  p_striker_name text default null,
  p_non_striker_name text default null,
  p_bowler_name text default null
)
returns public.match_delivery_events
language plpgsql
security definer
set search_path = public
as $$
declare
  actor uuid := auth.uid();
  target_match public.matches;
  next_event public.match_delivery_events;
  current_innings smallint := 1;
  next_delivery integer;
  v_batting_team team_label;
  v_striker_key text;
  v_non_striker_key text;
  v_bowler_key text;
begin
  if actor is null then raise exception 'Not authenticated'; end if;
  select * into target_match from public.matches where id = p_match_id;
  if target_match.id is null then raise exception 'Match not found'; end if;
  if target_match.creator_id <> actor then raise exception 'Only the match organizer can score'; end if;
  if target_match.status <> 'live' then raise exception 'Scoring is only available for live matches'; end if;
  if p_runs < 0 or p_runs > 7 or p_extras < 0 or p_extras > p_runs then raise exception 'Invalid run transition'; end if;
  if p_event_type = 'wicket' and p_dismissed_player is null and p_dismissal_type is null then raise exception 'Wicket details are required'; end if;

  if p_striker_id is null and coalesce(trim(p_striker_name), '') = '' then raise exception 'Striker is required'; end if;
  if p_non_striker_id is null and coalesce(trim(p_non_striker_name), '') = '' then raise exception 'Non-striker is required'; end if;
  if p_bowler_id is null and coalesce(trim(p_bowler_name), '') = '' then raise exception 'Bowler is required'; end if;

  v_striker_key := coalesce(p_striker_id::text, 'guest:' || lower(trim(p_striker_name)));
  v_non_striker_key := coalesce(p_non_striker_id::text, 'guest:' || lower(trim(p_non_striker_name)));
  v_bowler_key := coalesce(p_bowler_id::text, 'guest:' || lower(trim(p_bowler_name)));
  if v_striker_key = v_non_striker_key then raise exception 'Striker and non-striker must be different'; end if;

  select coalesce(max(innings_number), 1) into current_innings from public.match_delivery_events where match_id = p_match_id;
  select coalesce(max(delivery_number), 0) + 1 into next_delivery from public.match_delivery_events where match_id = p_match_id and innings_number = current_innings;
  select i.batting_team into v_batting_team from public.match_innings i where i.match_id = p_match_id and i.innings_number = current_innings;

  if p_striker_id is not null and not exists (select 1 from public.match_participants p join public.match_teams t on t.id = p.team_id where p.match_id = p_match_id and p.user_id = p_striker_id and t.label = v_batting_team) then
    raise exception 'Striker is not in the batting team';
  end if;
  if p_non_striker_id is not null and not exists (select 1 from public.match_participants p join public.match_teams t on t.id = p.team_id where p.match_id = p_match_id and p.user_id = p_non_striker_id and t.label = v_batting_team) then
    raise exception 'Non-striker is not in the batting team';
  end if;
  if p_bowler_id is not null and not exists (select 1 from public.match_participants p join public.match_teams t on t.id = p.team_id where p.match_id = p_match_id and p.user_id = p_bowler_id and t.label <> v_batting_team) then
    raise exception 'Bowler is not in the bowling team';
  end if;

  insert into public.match_delivery_events(
    match_id, innings_number, delivery_number, event_type, runs, extras, dismissal_type, dismissed_player,
    striker_id, non_striker_id, bowler_id, striker_name, non_striker_name, bowler_name, created_by
  )
    values (
      p_match_id, current_innings, next_delivery, p_event_type, p_runs, p_extras, p_dismissal_type, p_dismissed_player,
      p_striker_id, p_non_striker_id, p_bowler_id,
      case when p_striker_id is null then trim(p_striker_name) end,
      case when p_non_striker_id is null then trim(p_non_striker_name) end,
      case when p_bowler_id is null then trim(p_bowler_name) end,
      actor
    )
    returning * into next_event;
  insert into public.match_delivery_event_audit(match_id, event_id, action, event_snapshot, actor_id)
    values (p_match_id, next_event.id, 'created', to_jsonb(next_event), actor);
  perform public.project_delivery_events(p_match_id);
  return next_event;
end;
$$;

revoke all on function public.record_delivery_event(uuid, delivery_event_type, integer, integer, text, text, uuid, uuid, uuid, text, text, text) from public;
grant execute on function public.record_delivery_event(uuid, delivery_event_type, integer, integer, text, text, uuid, uuid, uuid, text, text, text) to authenticated;

-- project_delivery_events: group batters/bowlers by account id when present,
-- else by their guest name, so a guest's deliveries roll up into one row
-- just like a registered player's do.
create or replace function public.project_delivery_events(p_match_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_innings record;
  v_runs integer;
  v_wickets integer;
  v_extras integer;
  v_legal_balls integer;
begin
  for v_innings in select id, innings_number from public.match_innings where match_id = p_match_id loop
    select coalesce(sum(runs), 0), count(*) filter (where event_type = 'wicket'), coalesce(sum(extras), 0),
      count(*) filter (where event_type not in ('wide', 'no_ball', 'penalty_runs'))
      into v_runs, v_wickets, v_extras, v_legal_balls
      from public.match_delivery_events where match_id = p_match_id and innings_number = v_innings.innings_number;
    update public.match_innings set
      runs = v_runs,
      wickets = least(v_wickets, 15),
      extras = v_extras,
      overs = floor(v_legal_balls / 6)::numeric + ((v_legal_balls % 6)::numeric / 10),
      updated_at = now()
    where id = v_innings.id;

    delete from public.batting_entries where innings_id = v_innings.id;
    insert into public.batting_entries (innings_id, user_id, guest_name, batting_order, runs, balls, fours, sixes, dismissal)
    select
      v_innings.id,
      min(e.striker_id),
      min(e.striker_name),
      row_number() over (order by min(e.delivery_number)),
      coalesce(sum(e.runs - e.extras), 0),
      count(*) filter (where e.event_type not in ('wide', 'no_ball', 'penalty_runs')),
      count(*) filter (where e.event_type = 'four'),
      count(*) filter (where e.event_type = 'six'),
      coalesce(
        (select d.dismissal_type from public.match_delivery_events d
         where d.match_id = p_match_id and d.innings_number = v_innings.innings_number
           and coalesce(d.striker_id::text, 'guest:' || lower(d.striker_name)) = coalesce(e.striker_id::text, 'guest:' || lower(e.striker_name))
           and d.event_type = 'wicket'
         order by d.delivery_number desc limit 1),
        'not_out'
      )
    from public.match_delivery_events e
    where e.match_id = p_match_id and e.innings_number = v_innings.innings_number
      and coalesce(e.striker_id::text, e.striker_name) is not null
    group by coalesce(e.striker_id::text, 'guest:' || lower(e.striker_name));

    delete from public.bowling_entries where innings_id = v_innings.id;
    insert into public.bowling_entries (innings_id, user_id, guest_name, overs, maidens, runs, wickets)
    with per_ball as (
      select
        coalesce(e.bowler_id::text, 'guest:' || lower(e.bowler_name)) as bowler_key,
        e.bowler_id,
        e.bowler_name,
        e.event_type,
        e.runs,
        row_number() over (partition by coalesce(e.bowler_id::text, 'guest:' || lower(e.bowler_name)) order by e.delivery_number) as ball_seq
      from public.match_delivery_events e
      where e.match_id = p_match_id and e.innings_number = v_innings.innings_number
        and coalesce(e.bowler_id::text, e.bowler_name) is not null
        and e.event_type not in ('wide', 'no_ball', 'penalty_runs')
    ),
    per_over as (
      select bowler_key, floor((ball_seq - 1) / 6) as bowler_over,
        sum(case when event_type not in ('bye', 'leg_bye') then runs else 0 end) as over_runs,
        count(*) as balls_in_over
      from per_ball
      group by bowler_key, floor((ball_seq - 1) / 6)
    ),
    maiden_counts as (
      select bowler_key, count(*) as maidens
      from per_over
      where over_runs = 0 and balls_in_over = 6
      group by bowler_key
    ),
    bowler_totals as (
      select
        coalesce(e.bowler_id::text, 'guest:' || lower(e.bowler_name)) as bowler_key,
        min(e.bowler_id) as bowler_id,
        min(e.bowler_name) as bowler_name,
        count(*) filter (where e.event_type not in ('wide', 'no_ball', 'penalty_runs')) as legal_balls,
        coalesce(sum(e.runs) filter (where e.event_type not in ('bye', 'leg_bye')), 0) as conceded,
        count(*) filter (where e.event_type = 'wicket' and e.dismissal_type in ('bowled', 'caught', 'lbw', 'stumped', 'hit_wicket')) as wkts
      from public.match_delivery_events e
      where e.match_id = p_match_id and e.innings_number = v_innings.innings_number
        and coalesce(e.bowler_id::text, e.bowler_name) is not null
      group by coalesce(e.bowler_id::text, 'guest:' || lower(e.bowler_name))
    )
    select
      v_innings.id,
      bt.bowler_id,
      bt.bowler_name,
      floor(bt.legal_balls / 6)::numeric + ((bt.legal_balls % 6)::numeric / 10),
      coalesce(mc.maidens, 0),
      bt.conceded,
      bt.wkts
    from bowler_totals bt
    left join maiden_counts mc on mc.bowler_key = bt.bowler_key;
  end loop;
end;
$$;
