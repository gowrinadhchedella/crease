-- waitlist_entries: ordered waiting line per team once it is full

create table public.waitlist_entries (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  team_id uuid not null references public.match_teams(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  is_pro boolean not null default false,
  created_at timestamptz not null default now(),
  unique (team_id, user_id)
);

create index waitlist_team_order_idx on public.waitlist_entries (team_id, is_pro desc, created_at asc);
create index waitlist_user_idx on public.waitlist_entries (user_id);
