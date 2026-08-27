-- Append-only delivery events for deterministic, auditable scoring.
create type delivery_event_type as enum (
  'dot_ball', 'single', 'double', 'triple', 'four', 'six', 'wide',
  'no_ball', 'bye', 'leg_bye', 'wicket', 'penalty_runs'
);

create table public.match_delivery_events (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  innings_number smallint not null check (innings_number in (1, 2)),
  delivery_number integer not null check (delivery_number >= 1),
  event_type delivery_event_type not null,
  runs integer not null check (runs between 0 and 7),
  extras integer not null default 0 check (extras between 0 and 7),
  dismissal_type text,
  dismissed_player text,
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now(),
  unique (match_id, innings_number, delivery_number),
  check ((event_type = 'wicket') = (dismissed_player is not null or dismissal_type is not null))
);

create index match_delivery_events_match_idx on public.match_delivery_events (match_id, innings_number, delivery_number);
alter table public.match_delivery_events enable row level security;

create policy "delivery events readable by authenticated"
  on public.match_delivery_events for select using (auth.role() = 'authenticated');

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
  select coalesce(max(delivery_number), 0) + 1 into next_delivery
    from public.match_delivery_events where match_id = p_match_id and innings_number = current_innings;

  insert into public.match_delivery_events(match_id, innings_number, delivery_number, event_type, runs, extras, dismissal_type, dismissed_player, created_by)
  values (p_match_id, current_innings, next_delivery, p_event_type, p_runs, p_extras, p_dismissal_type, p_dismissed_player, actor)
  returning * into next_event;
  return next_event;
end;
$$;

revoke all on function public.record_delivery_event(uuid, delivery_event_type, integer, integer, text, text) from public;
grant execute on function public.record_delivery_event(uuid, delivery_event_type, integer, integer, text, text) to authenticated;