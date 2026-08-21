-- match_teams: exactly two rows (team_a, team_b) auto-created per match

create table public.match_teams (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  label team_label not null,
  name text,
  slots_total integer not null,
  slots_filled integer not null default 0 check (slots_filled >= 0 and slots_filled <= slots_total),
  unique (match_id, label)
);

create index match_teams_match_idx on public.match_teams (match_id);

create or replace function public.handle_new_match()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.match_teams (match_id, label, name, slots_total) values
    (new.id, 'team_a', 'Team A', new.players_per_team),
    (new.id, 'team_b', 'Team B', new.players_per_team);
  return new;
end;
$$;

create trigger on_match_created
  after insert on public.matches
  for each row execute function public.handle_new_match();
