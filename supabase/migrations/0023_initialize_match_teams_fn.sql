-- match_teams/match_participants have no client-facing INSERT/UPDATE policy
-- by design (only SECURITY DEFINER functions may write them, which is what
-- guarantees "organizer has final say" on join requests). That same lockdown
-- was silently blocking the match creator's own initial seeding step (taking
-- the first Team A slot, recording already-confirmed offline players), so it
-- needs its own trusted entry point too.

create or replace function public.initialize_match_teams(
  p_match_id uuid,
  p_existing_team_a_count integer default 0,
  p_existing_team_b_count integer default 0
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_match public.matches;
  v_team_a public.match_teams;
  v_team_b public.match_teams;
  v_team_a_filled integer;
  v_team_b_filled integer;
begin
  select * into v_match from public.matches where id = p_match_id;
  if v_match.id is null then
    raise exception 'Match not found';
  end if;
  if v_match.creator_id <> auth.uid() then
    raise exception 'Only the match creator can initialize teams';
  end if;

  select * into v_team_a from public.match_teams where match_id = p_match_id and label = 'team_a';
  select * into v_team_b from public.match_teams where match_id = p_match_id and label = 'team_b';

  insert into public.match_participants (match_id, team_id, user_id)
  values (p_match_id, v_team_a.id, auth.uid())
  on conflict (match_id, user_id) do nothing;

  v_team_a_filled := least(1 + greatest(p_existing_team_a_count, 0), v_team_a.slots_total);
  v_team_b_filled := least(greatest(p_existing_team_b_count, 0), v_team_b.slots_total);

  update public.match_teams set slots_filled = v_team_a_filled where id = v_team_a.id;
  update public.match_teams set slots_filled = v_team_b_filled where id = v_team_b.id;
end;
$$;
