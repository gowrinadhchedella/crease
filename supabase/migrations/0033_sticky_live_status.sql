-- sync_match_status previously recalculated status purely from the scheduled
-- match_date/start_time/end_time on every call. That meant an organizer who
-- manually started a match early (via "Start match" / Scorer Sam's "Start
-- scoring") would have it silently reverted back to 'upcoming' by the very
-- next status poll or page load, because "now" was still before the
-- scheduled start time. A manually-started match must stay live until it is
-- explicitly completed/cancelled, or its scheduled end time passes.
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
    then (target.match_date::text || ' ' || target.end_time::text)::timestamp at time zone target.timezone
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
