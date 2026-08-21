-- Match listings (ground, date, format, fee, slot counts) are not personally
-- sensitive and are the product's discovery funnel — visitors should be able
-- to see Featured Matches on the public landing page before creating an
-- account. Player profile data stays authenticated-only.

drop policy "matches readable by authenticated users" on public.matches;
create policy "matches are publicly readable"
  on public.matches for select
  using (true);

drop policy "match_teams readable by authenticated users" on public.match_teams;
create policy "match_teams are publicly readable"
  on public.match_teams for select
  using (true);
