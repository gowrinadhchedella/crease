-- match_participants: confirmed roster, one row per player per match

create table public.match_participants (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  team_id uuid not null references public.match_teams(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  unique (match_id, user_id)
);

create index match_participants_match_idx on public.match_participants (match_id);
create index match_participants_team_idx on public.match_participants (team_id);
create index match_participants_user_idx on public.match_participants (user_id);
