alter table public.match_delivery_events
  add column if not exists striker_id uuid references public.profiles(id),
  add column if not exists non_striker_id uuid references public.profiles(id),
  add column if not exists bowler_id uuid references public.profiles(id);

create or replace function public.record_delivery_event(
  p_match_id uuid,
  p_event_type delivery_event_type,
  p_runs integer,
  p_extras integer default 0,
  p_dismissal_type text default null,
  p_dismissed_player text default null,
  p_striker_id uuid default null,
  p_non_striker_id uuid default null,
  p_bowler_id uuid default null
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
begin
  if actor is null then raise exception 'Not authenticated'; end if;
  select * into target_match from public.matches where id = p_match_id;
  if target_match.id is null then raise exception 'Match not found'; end if;
  if target_match.creator_id <> actor then raise exception 'Only the match organizer can score'; end if;
  if target_match.status <> 'live' then raise exception 'Scoring is only available for live matches'; end if;
  if p_striker_id is null or p_non_striker_id is null or p_bowler_id is null then raise exception 'Striker, non-striker, and bowler are required'; end if;
  if p_striker_id = p_non_striker_id then raise exception 'Striker and non-striker must be different'; end if;
  if p_runs < 0 or p_runs > 7 or p_extras < 0 or p_extras > p_runs then raise exception 'Invalid run transition'; end if;
  if p_event_type = 'wicket' and p_dismissed_player is null and p_dismissal_type is null then raise exception 'Wicket details are required'; end if;
  select coalesce(max(innings_number), 1) into current_innings from public.match_delivery_events where match_id = p_match_id;
  select coalesce(max(delivery_number), 0) + 1 into next_delivery from public.match_delivery_events where match_id = p_match_id and innings_number = current_innings;
  select i.batting_team into v_batting_team from public.match_innings i where i.match_id = p_match_id and i.innings_number = current_innings;
  if not exists (select 1 from public.match_participants p join public.match_teams t on t.id = p.team_id where p.match_id = p_match_id and p.user_id = p_striker_id and t.label = v_batting_team) then raise exception 'Striker is not in the batting team'; end if;
  if not exists (select 1 from public.match_participants p join public.match_teams t on t.id = p.team_id where p.match_id = p_match_id and p.user_id = p_non_striker_id and t.label = v_batting_team) then raise exception 'Non-striker is not in the batting team'; end if;
  if not exists (select 1 from public.match_participants p join public.match_teams t on t.id = p.team_id where p.match_id = p_match_id and p.user_id = p_bowler_id and t.label <> v_batting_team) then raise exception 'Bowler is not in the bowling team'; end if;
  insert into public.match_delivery_events(match_id, innings_number, delivery_number, event_type, runs, extras, dismissal_type, dismissed_player, striker_id, non_striker_id, bowler_id, created_by)
    values (p_match_id, current_innings, next_delivery, p_event_type, p_runs, p_extras, p_dismissal_type, p_dismissed_player, p_striker_id, p_non_striker_id, p_bowler_id, actor)
    returning * into next_event;
  insert into public.match_delivery_event_audit(match_id, event_id, action, event_snapshot, actor_id)
    values (p_match_id, next_event.id, 'created', to_jsonb(next_event), actor);
  perform public.project_delivery_events(p_match_id);
  return next_event;
end;
$$;

revoke all on function public.record_delivery_event(uuid, delivery_event_type, integer, integer, text, text) from public;
revoke all on function public.record_delivery_event(uuid, delivery_event_type, integer, integer, text, text, uuid, uuid, uuid) from public;
grant execute on function public.record_delivery_event(uuid, delivery_event_type, integer, integer, text, text, uuid, uuid, uuid) to authenticated;