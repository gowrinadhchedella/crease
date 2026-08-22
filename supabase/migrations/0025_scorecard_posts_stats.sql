-- Scorecards, social posts, and career aggregates.

-- ---------------------------------------------------------------------------
-- Match innings + batting/bowling lines
-- ---------------------------------------------------------------------------

create table public.match_innings (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  innings_number smallint not null check (innings_number in (1, 2)),
  batting_team public.team_label not null,
  runs integer not null default 0 check (runs >= 0),
  wickets integer not null default 0 check (wickets >= 0 and wickets <= 15),
  overs numeric(4,1) not null default 0 check (overs >= 0),
  extras integer not null default 0 check (extras >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (match_id, innings_number)
);

create index match_innings_match_idx on public.match_innings (match_id);

create table public.batting_entries (
  id uuid primary key default gen_random_uuid(),
  innings_id uuid not null references public.match_innings(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  batting_order smallint not null default 1 check (batting_order >= 1),
  runs integer not null default 0 check (runs >= 0),
  balls integer not null default 0 check (balls >= 0),
  fours integer not null default 0 check (fours >= 0),
  sixes integer not null default 0 check (sixes >= 0),
  dismissal text not null default 'not_out'
    check (dismissal in (
      'not_out', 'bowled', 'caught', 'lbw', 'run_out', 'stumped',
      'hit_wicket', 'retired', 'did_not_bat'
    )),
  created_at timestamptz not null default now(),
  unique (innings_id, user_id)
);

create index batting_entries_user_idx on public.batting_entries (user_id);
create index batting_entries_innings_idx on public.batting_entries (innings_id);

create table public.bowling_entries (
  id uuid primary key default gen_random_uuid(),
  innings_id uuid not null references public.match_innings(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  overs numeric(4,1) not null default 0 check (overs >= 0),
  maidens integer not null default 0 check (maidens >= 0),
  runs integer not null default 0 check (runs >= 0),
  wickets integer not null default 0 check (wickets >= 0),
  created_at timestamptz not null default now(),
  unique (innings_id, user_id)
);

create index bowling_entries_user_idx on public.bowling_entries (user_id);
create index bowling_entries_innings_idx on public.bowling_entries (innings_id);

-- ---------------------------------------------------------------------------
-- Social posts (Explore)
-- ---------------------------------------------------------------------------

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  match_id uuid references public.matches(id) on delete set null,
  body text not null check (char_length(body) between 1 and 2000),
  image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index posts_created_idx on public.posts (created_at desc);
create index posts_user_idx on public.posts (user_id);

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

alter table public.match_innings enable row level security;
alter table public.batting_entries enable row level security;
alter table public.bowling_entries enable row level security;
alter table public.posts enable row level security;

create policy "innings readable by authenticated"
  on public.match_innings for select
  using (auth.role() = 'authenticated');

create policy "creator manages innings"
  on public.match_innings for all
  using (
    exists (
      select 1 from public.matches m
      where m.id = match_id and m.creator_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.matches m
      where m.id = match_id and m.creator_id = auth.uid()
    )
  );

create policy "batting readable by authenticated"
  on public.batting_entries for select
  using (auth.role() = 'authenticated');

create policy "creator manages batting"
  on public.batting_entries for all
  using (
    exists (
      select 1
      from public.match_innings i
      join public.matches m on m.id = i.match_id
      where i.id = innings_id and m.creator_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.match_innings i
      join public.matches m on m.id = i.match_id
      where i.id = innings_id and m.creator_id = auth.uid()
    )
  );

create policy "bowling readable by authenticated"
  on public.bowling_entries for select
  using (auth.role() = 'authenticated');

create policy "creator manages bowling"
  on public.bowling_entries for all
  using (
    exists (
      select 1
      from public.match_innings i
      join public.matches m on m.id = i.match_id
      where i.id = innings_id and m.creator_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.match_innings i
      join public.matches m on m.id = i.match_id
      where i.id = innings_id and m.creator_id = auth.uid()
    )
  );

create policy "posts readable by authenticated"
  on public.posts for select
  using (auth.role() = 'authenticated');

create policy "users create own posts"
  on public.posts for insert
  with check (auth.uid() = user_id);

create policy "users update own posts"
  on public.posts for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "users delete own posts"
  on public.posts for delete
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Storage: post images
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'posts',
  'posts',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update set public = true;

drop policy if exists "post images are publicly readable" on storage.objects;
drop policy if exists "users upload post photos" on storage.objects;
drop policy if exists "users update own post photos" on storage.objects;
drop policy if exists "users delete own post photos" on storage.objects;

create policy "post images are publicly readable"
  on storage.objects for select
  using (bucket_id = 'posts');

create policy "users upload post photos"
  on storage.objects for insert
  with check (
    bucket_id = 'posts'
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "users update own post photos"
  on storage.objects for update
  using (
    bucket_id = 'posts'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "users delete own post photos"
  on storage.objects for delete
  using (
    bucket_id = 'posts'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ---------------------------------------------------------------------------
-- Leaderboard helpers
-- ---------------------------------------------------------------------------

create or replace function public.top_batsmen(p_limit integer default 10)
returns table (
  user_id uuid,
  full_name text,
  username text,
  avatar_url text,
  is_pro boolean,
  matches integer,
  runs integer,
  balls integer,
  fours integer,
  sixes integer,
  average numeric,
  strike_rate numeric
)
language sql
stable
security definer
set search_path = public
as $$
  select
    p.id as user_id,
    p.full_name,
    p.username,
    p.avatar_url,
    p.is_pro,
    count(distinct i.match_id)::integer as matches,
    coalesce(sum(b.runs), 0)::integer as runs,
    coalesce(sum(b.balls), 0)::integer as balls,
    coalesce(sum(b.fours), 0)::integer as fours,
    coalesce(sum(b.sixes), 0)::integer as sixes,
    case
      when count(*) filter (where b.dismissal <> 'not_out' and b.dismissal <> 'did_not_bat' and b.dismissal <> 'retired') = 0
        then null
      else round(
        coalesce(sum(b.runs), 0)::numeric
        / nullif(count(*) filter (where b.dismissal <> 'not_out' and b.dismissal <> 'did_not_bat' and b.dismissal <> 'retired'), 0),
        2
      )
    end as average,
    case
      when coalesce(sum(b.balls), 0) = 0 then null
      else round((coalesce(sum(b.runs), 0)::numeric * 100) / sum(b.balls), 2)
    end as strike_rate
  from public.batting_entries b
  join public.match_innings i on i.id = b.innings_id
  join public.profiles p on p.id = b.user_id
  where b.dismissal <> 'did_not_bat'
  group by p.id, p.full_name, p.username, p.avatar_url, p.is_pro
  having coalesce(sum(b.runs), 0) > 0
  order by runs desc, strike_rate desc nulls last
  limit greatest(p_limit, 1);
$$;

create or replace function public.top_bowlers(p_limit integer default 10)
returns table (
  user_id uuid,
  full_name text,
  username text,
  avatar_url text,
  is_pro boolean,
  matches integer,
  overs numeric,
  maidens integer,
  runs integer,
  wickets integer,
  economy numeric,
  average numeric
)
language sql
stable
security definer
set search_path = public
as $$
  select
    p.id as user_id,
    p.full_name,
    p.username,
    p.avatar_url,
    p.is_pro,
    count(distinct i.match_id)::integer as matches,
    coalesce(sum(b.overs), 0)::numeric as overs,
    coalesce(sum(b.maidens), 0)::integer as maidens,
    coalesce(sum(b.runs), 0)::integer as runs,
    coalesce(sum(b.wickets), 0)::integer as wickets,
    case
      when coalesce(sum(b.overs), 0) = 0 then null
      else round(coalesce(sum(b.runs), 0)::numeric / nullif(sum(b.overs), 0), 2)
    end as economy,
    case
      when coalesce(sum(b.wickets), 0) = 0 then null
      else round(coalesce(sum(b.runs), 0)::numeric / sum(b.wickets), 2)
    end as average
  from public.bowling_entries b
  join public.match_innings i on i.id = b.innings_id
  join public.profiles p on p.id = b.user_id
  group by p.id, p.full_name, p.username, p.avatar_url, p.is_pro
  having coalesce(sum(b.wickets), 0) > 0
  order by wickets desc, economy asc nulls last
  limit greatest(p_limit, 1);
$$;

grant execute on function public.top_batsmen(integer) to authenticated;
grant execute on function public.top_bowlers(integer) to authenticated;
