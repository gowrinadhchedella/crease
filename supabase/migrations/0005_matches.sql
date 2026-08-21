-- matches

create table public.matches (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text,
  ground_name text not null,
  address text,
  city text,
  lat double precision,
  lng double precision,
  match_date date not null,
  start_time time not null,
  end_time time,
  format match_format not null default 't20',
  overs integer check (overs is null or overs > 0),
  ball_type ball_type not null default 'tennis',
  entry_fee numeric(10, 2) not null default 0 check (entry_fee >= 0),
  players_per_team integer not null check (players_per_team between 2 and 15),
  skill_requirement skill_level,
  status match_status not null default 'upcoming',
  cancellation_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger matches_set_updated_at
  before update on public.matches
  for each row execute function public.set_updated_at();

create index matches_date_idx on public.matches (match_date);
create index matches_lat_lng_idx on public.matches (lat, lng);
create index matches_status_idx on public.matches (status);
create index matches_creator_idx on public.matches (creator_id);
