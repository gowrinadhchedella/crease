alter table public.matches add column if not exists timezone text not null default 'UTC';

create table public.match_delivery_event_audit (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  event_id uuid not null,
  action text not null check (action in ('created', 'undone')),
  event_snapshot jsonb not null,
  actor_id uuid not null references public.profiles(id),
  created_at timestamptz not null default now()
);

alter table public.match_delivery_event_audit enable row level security;
create policy "delivery audit readable by match users"
  on public.match_delivery_event_audit for select using (auth.role() = 'authenticated');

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
  end loop;
end;
$$;

create or replace function public.undo_last_delivery_event(p_match_id uuid)
returns public.match_delivery_events
language plpgsql
security definer
set search_path = public
as $$
declare
  actor uuid := auth.uid();
  target_match public.matches;
  removed public.match_delivery_events;
begin
  select * into target_match from public.matches where id = p_match_id;
  if actor is null then raise exception 'Not authenticated'; end if;
  if target_match.id is null then raise exception 'Match not found'; end if;
  if target_match.creator_id <> actor then raise exception 'Only the match organizer can undo scoring'; end if;
  if target_match.status <> 'live' then raise exception 'Undo is only available for live matches'; end if;
  select * into removed from public.match_delivery_events where match_id = p_match_id order by created_at desc limit 1 for update;
  if removed.id is null then raise exception 'There are no scoring events to undo'; end if;
  insert into public.match_delivery_event_audit(match_id, event_id, action, event_snapshot, actor_id)
    values (p_match_id, removed.id, 'undone', to_jsonb(removed), actor);
  delete from public.match_delivery_events where id = removed.id;
  perform public.project_delivery_events(p_match_id);
  return removed;
end;
$$;

create or replace function public.sync_match_status(p_match_id uuid)
returns public.match_status
language plpgsql
security definer
set search_path = public
as $$
declare
  target public.matches;
  calculated public.match_status;
begin
  select * into target from public.matches where id = p_match_id;
  if target.id is null then raise exception 'Match not found'; end if;
  if target.status = 'cancelled' then return target.status; end if;
  if now() < ((target.match_date::text || ' ' || target.start_time::text)::timestamp at time zone target.timezone) then
    calculated := 'upcoming';
  elsif target.end_time is not null and now() >= ((target.match_date::text || ' ' || target.end_time::text)::timestamp at time zone target.timezone) then
    calculated := 'completed';
  else
    calculated := 'live';
  end if;
  if target.status <> 'completed' and target.status <> calculated then
    update public.matches set status = calculated, updated_at = now() where id = p_match_id;
  end if;
  return calculated;
end;
$$;

revoke all on function public.project_delivery_events(uuid) from public;
revoke all on function public.undo_last_delivery_event(uuid) from public;
revoke all on function public.sync_match_status(uuid) from public;
grant execute on function public.undo_last_delivery_event(uuid) to authenticated;
grant execute on function public.sync_match_status(uuid) to authenticated;

-- Replace the insert function after projection and audit tables exist.
create or replace function public.record_delivery_event(
  p_match_id uuid,
  p_event_type delivery_event_type,
  p_runs integer,
  p_extras integer default 0,
  p_dismissal_type text default null,
  p_dismissed_player text default null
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
begin
  if actor is null then raise exception 'Not authenticated'; end if;
  select * into target_match from public.matches where id = p_match_id;
  if target_match.id is null then raise exception 'Match not found'; end if;
  if target_match.creator_id <> actor then raise exception 'Only the match organizer can score'; end if;
  if target_match.status <> 'live' then raise exception 'Scoring is only available for live matches'; end if;
  if p_runs < 0 or p_runs > 7 or p_extras < 0 or p_extras > p_runs then raise exception 'Invalid run transition'; end if;
  if p_event_type = 'wicket' and p_dismissed_player is null and p_dismissal_type is null then raise exception 'Wicket details are required'; end if;
  select coalesce(max(innings_number), 1) into current_innings from public.match_delivery_events where match_id = p_match_id;
  select coalesce(max(delivery_number), 0) + 1 into next_delivery from public.match_delivery_events where match_id = p_match_id and innings_number = current_innings;
  insert into public.match_delivery_events(match_id, innings_number, delivery_number, event_type, runs, extras, dismissal_type, dismissed_player, created_by)
    values (p_match_id, current_innings, next_delivery, p_event_type, p_runs, p_extras, p_dismissal_type, p_dismissed_player, actor)
    returning * into next_event;
  insert into public.match_delivery_event_audit(match_id, event_id, action, event_snapshot, actor_id)
    values (p_match_id, next_event.id, 'created', to_jsonb(next_event), actor);
  perform public.project_delivery_events(p_match_id);
  return next_event;
end;
$$;

revoke all on function public.record_delivery_event(uuid, delivery_event_type, integer, integer, text, text) from public;
grant execute on function public.record_delivery_event(uuid, delivery_event_type, integer, integer, text, text) to authenticated;