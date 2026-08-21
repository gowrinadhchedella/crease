-- removal_records: audit trail whenever an organizer removes a participant

create table public.removal_records (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  removed_user_id uuid not null references public.profiles(id) on delete cascade,
  removed_by_id uuid not null references public.profiles(id) on delete cascade,
  reason text,
  created_at timestamptz not null default now()
);

create index removal_records_match_idx on public.removal_records (match_id);
create index removal_records_user_idx on public.removal_records (removed_user_id);
