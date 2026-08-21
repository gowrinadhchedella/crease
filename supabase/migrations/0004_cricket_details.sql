-- cricket_details: one row per profile, the cricket-specific attributes

create table public.cricket_details (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  role player_role not null,
  batting_style batting_style not null,
  bowling_style bowling_style not null default 'none',
  skill_level skill_level not null,
  ball_preference ball_preference not null default 'both',
  preferred_days text[] not null default '{}',
  preferred_time preferred_time,
  availability_status availability_status not null default 'available',
  max_travel_km integer not null default 10 check (max_travel_km > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger cricket_details_set_updated_at
  before update on public.cricket_details
  for each row execute function public.set_updated_at();

create index cricket_details_role_idx on public.cricket_details (role);
create index cricket_details_skill_idx on public.cricket_details (skill_level);
create index cricket_details_availability_idx on public.cricket_details (availability_status);
