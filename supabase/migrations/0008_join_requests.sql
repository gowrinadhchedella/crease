-- join_requests: a player requesting to join a specific team

create table public.join_requests (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  team_id uuid not null references public.match_teams(id) on delete cascade,
  requester_id uuid not null references public.profiles(id) on delete cascade,
  status join_request_status not null default 'pending',
  is_pro boolean not null default false,
  message text,
  created_at timestamptz not null default now(),
  decided_at timestamptz
);

-- Only one pending request per user per match at a time.
create unique index join_requests_one_pending_per_user
  on public.join_requests (match_id, requester_id)
  where status = 'pending';

-- Priority queue: Pro players surface first, otherwise FIFO.
create index join_requests_team_queue_idx
  on public.join_requests (team_id, is_pro desc, created_at asc)
  where status = 'pending';

create index join_requests_requester_idx on public.join_requests (requester_id);
