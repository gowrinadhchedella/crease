-- The dismissal lookup in the batting insert referenced e.striker_id /
-- e.striker_name directly inside a correlated subquery while grouping by a
-- computed coalesce() expression — Postgres can't prove those raw columns
-- are functionally dependent on the group-by expression, so it rejected the
-- query ("subquery uses ungrouped column"). Restructured with CTEs (same
-- pattern already used for the bowling projection) instead of a correlated
-- subquery.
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
    with striker_totals as (
      select
        coalesce(e.striker_id::text, 'guest:' || lower(e.striker_name)) as striker_key,
        min(e.striker_id::text)::uuid as striker_id,
        min(e.striker_name) as striker_name,
        min(e.delivery_number) as first_ball,
        coalesce(sum(e.runs - e.extras), 0) as runs,
        count(*) filter (where e.event_type not in ('wide', 'no_ball', 'penalty_runs')) as balls,
        count(*) filter (where e.event_type = 'four') as fours,
        count(*) filter (where e.event_type = 'six') as sixes
      from public.match_delivery_events e
      where e.match_id = p_match_id and e.innings_number = v_innings.innings_number
        and coalesce(e.striker_id::text, e.striker_name) is not null
      group by coalesce(e.striker_id::text, 'guest:' || lower(e.striker_name))
    ),
    dismissals as (
      select
        coalesce(d.striker_id::text, 'guest:' || lower(d.striker_name)) as striker_key,
        d.dismissal_type,
        row_number() over (partition by coalesce(d.striker_id::text, 'guest:' || lower(d.striker_name)) order by d.delivery_number desc) as rn
      from public.match_delivery_events d
      where d.match_id = p_match_id and d.innings_number = v_innings.innings_number and d.event_type = 'wicket'
    )
    select
      v_innings.id,
      st.striker_id,
      st.striker_name,
      row_number() over (order by st.first_ball),
      st.runs, st.balls, st.fours, st.sixes,
      coalesce(dm.dismissal_type, 'not_out')
    from striker_totals st
    left join dismissals dm on dm.striker_key = st.striker_key and dm.rn = 1;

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
        min(e.bowler_id::text)::uuid as bowler_id,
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
