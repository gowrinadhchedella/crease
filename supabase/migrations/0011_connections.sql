-- connections: social connection graph between players

create table public.connections (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  addressee_id uuid not null references public.profiles(id) on delete cascade,
  status connection_status not null default 'pending',
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  check (requester_id <> addressee_id)
);

-- Prevent duplicate requests in either direction between the same two users.
create unique index connections_unique_pair
  on public.connections (least(requester_id, addressee_id), greatest(requester_id, addressee_id));

create index connections_requester_idx on public.connections (requester_id);
create index connections_addressee_idx on public.connections (addressee_id);
