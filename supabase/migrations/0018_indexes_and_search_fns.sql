-- Nearby-match / nearby-player search.
--
-- Plain lat/lng + a Haversine SQL function, not PostGIS: right-sized for a
-- demo-scale dataset. The composite (lat, lng) btree indexes created on
-- matches/profiles in earlier migrations serve as the bounding-box prefilter
-- referenced below. Upgrade path if this ever needs to scale: add
-- `create extension postgis;` and a generated `geography` column with a
-- GIST index — additive, not a rewrite.

create or replace function public.nearby_matches(
  p_lat double precision,
  p_lng double precision,
  p_radius_km double precision default 25
)
returns table (
  id uuid,
  creator_id uuid,
  title text,
  description text,
  ground_name text,
  address text,
  city text,
  lat double precision,
  lng double precision,
  match_date date,
  start_time time,
  end_time time,
  format match_format,
  overs integer,
  ball_type ball_type,
  entry_fee numeric,
  players_per_team integer,
  skill_requirement skill_level,
  status match_status,
  created_at timestamptz,
  distance_km double precision
)
language sql
stable
as $$
  select
    m.id, m.creator_id, m.title, m.description, m.ground_name, m.address, m.city,
    m.lat, m.lng, m.match_date, m.start_time, m.end_time, m.format, m.overs, m.ball_type,
    m.entry_fee, m.players_per_team, m.skill_requirement, m.status, m.created_at,
    6371 * acos(least(1, greatest(-1,
      cos(radians(p_lat)) * cos(radians(m.lat)) * cos(radians(m.lng) - radians(p_lng))
      + sin(radians(p_lat)) * sin(radians(m.lat))
    ))) as distance_km
  from public.matches m
  where m.lat is not null and m.lng is not null
    and m.lat between p_lat - (p_radius_km / 111.0) and p_lat + (p_radius_km / 111.0)
    and m.lng between p_lng - (p_radius_km / (111.0 * cos(radians(p_lat)))) and p_lng + (p_radius_km / (111.0 * cos(radians(p_lat))))
  order by distance_km asc;
$$;

create or replace function public.nearby_players(
  p_lat double precision,
  p_lng double precision,
  p_radius_km double precision default 25
)
returns table (
  id uuid,
  full_name text,
  username text,
  avatar_url text,
  bio text,
  city text,
  is_pro boolean,
  role player_role,
  skill_level skill_level,
  ball_preference ball_preference,
  availability_status availability_status,
  distance_km double precision
)
language sql
stable
as $$
  select
    p.id, p.full_name, p.username, p.avatar_url, p.bio, p.city, p.is_pro,
    cd.role, cd.skill_level, cd.ball_preference, cd.availability_status,
    6371 * acos(least(1, greatest(-1,
      cos(radians(p_lat)) * cos(radians(p.lat)) * cos(radians(p.lng) - radians(p_lng))
      + sin(radians(p_lat)) * sin(radians(p.lat))
    ))) as distance_km
  from public.profiles p
  join public.cricket_details cd on cd.user_id = p.id
  where p.lat is not null and p.lng is not null
    and p.lat between p_lat - (p_radius_km / 111.0) and p_lat + (p_radius_km / 111.0)
    and p.lng between p_lng - (p_radius_km / (111.0 * cos(radians(p_lat)))) and p_lng + (p_radius_km / (111.0 * cos(radians(p_lat))))
  order by p.is_pro desc, distance_km asc;
$$;
