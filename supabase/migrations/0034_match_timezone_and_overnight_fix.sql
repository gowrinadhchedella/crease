-- Two compounding bugs in match lifecycle timing:
--
-- 1. `matches.timezone` was never actually set by the app (createMatch never
--    passed it), so every match defaulted to 'UTC' regardless of where the
--    organizer actually is. A match scheduled for "10:00 PM" IST was read as
--    10:00 PM UTC — 5.5 hours later — so sync_match_status kept it
--    "upcoming" through the organizer's entire real-world match. The app
--    code now captures the browser's IANA timezone at match creation; this
--    backfills existing rows that got the wrong 'UTC' default with the
--    timezone this app's actual matches were created in.
update public.matches set timezone = 'Asia/Kolkata' where timezone = 'UTC';

-- 2. sync_match_status combined end_time with the SAME match_date as
--    start_time. For a match spanning midnight (e.g. start 10:28 PM, end
--    1:30 AM), that produced a computed end timestamp *before* the computed
--    start timestamp — so `now() >= scheduled_end` could be true before the
--    match had even started, jumping straight from 'upcoming' to
--    'completed' and skipping 'live' entirely.
create or replace function public.sync_match_status(p_match_id uuid)
returns public.match_status
language plpgsql
security definer
set search_path = public
as $$
declare
  target public.matches;
  calculated public.match_status;
  scheduled_start timestamp;
  scheduled_end timestamp;
begin
  select * into target from public.matches where id = p_match_id;
  if target.id is null then raise exception 'Match not found'; end if;
  if target.status in ('cancelled', 'completed') then return target.status; end if;

  scheduled_start := (target.match_date::text || ' ' || target.start_time::text)::timestamp at time zone target.timezone;
  scheduled_end := case when target.end_time is not null
    then (
      (target.match_date + case when target.end_time < target.start_time then 1 else 0 end)::text
      || ' ' || target.end_time::text
    )::timestamp at time zone target.timezone
    else null end;

  if target.status = 'live' then
    if scheduled_end is not null and now() >= scheduled_end then
      calculated := 'completed';
    else
      calculated := 'live';
    end if;
  elsif now() < scheduled_start then
    calculated := 'upcoming';
  elsif scheduled_end is not null and now() >= scheduled_end then
    calculated := 'completed';
  elsif scheduled_end is null and current_date > target.match_date then
    calculated := 'completed';
  else
    calculated := 'live';
  end if;

  if target.status <> calculated then
    update public.matches set status = calculated, updated_at = now() where id = p_match_id;
  end if;
  return calculated;
end;
$$;

revoke all on function public.sync_match_status(uuid) from public;
grant execute on function public.sync_match_status(uuid) to authenticated;
