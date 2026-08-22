-- Match organizer contact + ground photo for richer match listings.

alter table public.matches
  add column if not exists contact_phone text,
  add column if not exists ground_image_url text;

-- Return type change requires drop + recreate.
drop function if exists public.nearby_matches(double precision, double precision, double precision);

create function public.nearby_matches(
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
  contact_phone text,
  ground_image_url text,
  distance_km double precision
)
language sql
stable
as $$
  select
    m.id, m.creator_id, m.title, m.description, m.ground_name, m.address, m.city,
    m.lat, m.lng, m.match_date, m.start_time, m.end_time, m.format, m.overs, m.ball_type,
    m.entry_fee, m.players_per_team, m.skill_requirement, m.status, m.created_at,
    m.contact_phone, m.ground_image_url,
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

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'grounds',
  'grounds',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update set public = true;

drop policy if exists "ground images are publicly readable" on storage.objects;
drop policy if exists "users upload ground photos" on storage.objects;
drop policy if exists "users update own ground photos" on storage.objects;
drop policy if exists "users delete own ground photos" on storage.objects;

create policy "ground images are publicly readable"
  on storage.objects for select
  using (bucket_id = 'grounds');

create policy "users upload ground photos"
  on storage.objects for insert
  with check (
    bucket_id = 'grounds'
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "users update own ground photos"
  on storage.objects for update
  using (
    bucket_id = 'grounds'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "users delete own ground photos"
  on storage.objects for delete
  using (
    bucket_id = 'grounds'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
