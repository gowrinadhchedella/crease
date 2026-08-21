-- join_requests.is_pro drives priority ordering in the join queue. The RLS
-- insert policy only checks `auth.uid() = requester_id`, not the is_pro
-- value, so a client could otherwise insert with is_pro=true directly via
-- PostgREST and jump the queue without actually being a Pro subscriber.
-- Force the real value server-side on every insert, ignoring client input.

create or replace function public.set_join_request_is_pro()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  select coalesce(p.is_pro, false) into new.is_pro
  from public.profiles p
  where p.id = new.requester_id;
  return new;
end;
$$;

create trigger join_requests_enforce_is_pro
  before insert on public.join_requests
  for each row execute function public.set_join_request_is_pro();
