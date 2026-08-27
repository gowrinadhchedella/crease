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
  elsif target.end_time is null and current_date > target.match_date then
    calculated := 'completed';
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

revoke all on function public.sync_match_status(uuid) from public;
grant execute on function public.sync_match_status(uuid) to authenticated;