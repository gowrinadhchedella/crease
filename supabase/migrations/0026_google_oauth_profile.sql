-- Improve Google / OAuth signup profile seeding (name, avatar, unique username).

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_full_name text;
  v_username text;
  v_avatar text;
  v_base text;
begin
  v_full_name := coalesce(
    nullif(trim(new.raw_user_meta_data->>'full_name'), ''),
    nullif(trim(new.raw_user_meta_data->>'name'), ''),
    split_part(coalesce(new.email, 'player@crease'), '@', 1)
  );

  v_avatar := coalesce(
    nullif(trim(new.raw_user_meta_data->>'avatar_url'), ''),
    nullif(trim(new.raw_user_meta_data->>'picture'), '')
  );

  v_base := coalesce(
    nullif(trim(new.raw_user_meta_data->>'username'), ''),
    nullif(trim(new.raw_user_meta_data->>'preferred_username'), ''),
    lower(regexp_replace(split_part(coalesce(new.email, 'player'), '@', 1), '[^a-z0-9_]', '_', 'g'))
  );
  if v_base is null or length(v_base) < 2 then
    v_base := 'player';
  end if;
  v_base := left(v_base, 24);
  v_username := left(v_base || '_' || substr(replace(new.id::text, '-', ''), 1, 6), 32);

  insert into public.profiles (id, full_name, username, avatar_url)
  values (new.id, v_full_name, v_username, v_avatar)
  on conflict (id) do update
    set
      full_name = coalesce(nullif(public.profiles.full_name, ''), excluded.full_name),
      avatar_url = coalesce(public.profiles.avatar_url, excluded.avatar_url);

  return new;
end;
$$;
