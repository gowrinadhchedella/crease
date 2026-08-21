-- Demo data so the app is testable immediately after `supabase db reset`.
-- All demo accounts use the password: password123

do $$
declare
  u_arjun    uuid := '11111111-1111-1111-1111-111111111101';
  u_rahul    uuid := '11111111-1111-1111-1111-111111111102';
  u_sai      uuid := '11111111-1111-1111-1111-111111111103';
  u_karthik  uuid := '11111111-1111-1111-1111-111111111104';
  u_vikram   uuid := '11111111-1111-1111-1111-111111111105';
  u_naveen   uuid := '11111111-1111-1111-1111-111111111106';
  u_deepak   uuid := '11111111-1111-1111-1111-111111111107';
  u_manoj    uuid := '11111111-1111-1111-1111-111111111108';
  u_priya    uuid := '11111111-1111-1111-1111-111111111109';
  u_sneha    uuid := '11111111-1111-1111-1111-111111111110';
  u_ravi     uuid := '11111111-1111-1111-1111-111111111111';
  u_kiran    uuid := '11111111-1111-1111-1111-111111111112';

  m_sunday   uuid := '22222222-2222-2222-2222-222222222201'; -- upcoming, needs players
  m_derby    uuid := '22222222-2222-2222-2222-222222222202'; -- upcoming, nearly full + waitlist
  m_evening  uuid := '22222222-2222-2222-2222-222222222203'; -- upcoming, fresh
  m_past     uuid := '22222222-2222-2222-2222-222222222204'; -- completed

  t_sunday_a uuid; t_sunday_b uuid;
  t_derby_a uuid; t_derby_b uuid;
  t_evening_a uuid; t_evening_b uuid;
  t_past_a uuid; t_past_b uuid;

  demo_password text := crypt('password123', gen_salt('bf'));
begin
  -- ── Auth users (trigger auto-creates a matching profiles row) ──────────
  -- email_change and email_change_token_new have no column default (unlike
  -- the other GoTrue token columns) and must be set to '' explicitly here —
  -- left NULL, GoTrue's password-grant login fails with "converting NULL to
  -- string is unsupported" since its Go struct scans them as plain strings.
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change, email_change_token_new
  ) values
    ('00000000-0000-0000-0000-000000000000', u_arjun,   'authenticated', 'authenticated', 'arjun@crease.dev',   demo_password, now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Arjun Reddy","username":"arjun_reddy"}', now(), now(), '', '', '', ''),
    ('00000000-0000-0000-0000-000000000000', u_rahul,   'authenticated', 'authenticated', 'rahul@crease.dev',   demo_password, now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Rahul Sharma","username":"rahul_sharma"}', now(), now(), '', '', '', ''),
    ('00000000-0000-0000-0000-000000000000', u_sai,     'authenticated', 'authenticated', 'sai@crease.dev',     demo_password, now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Sai Kumar","username":"sai_kumar"}', now(), now(), '', '', '', ''),
    ('00000000-0000-0000-0000-000000000000', u_karthik, 'authenticated', 'authenticated', 'karthik@crease.dev', demo_password, now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Karthik Rao","username":"karthik_rao"}', now(), now(), '', '', '', ''),
    ('00000000-0000-0000-0000-000000000000', u_vikram,  'authenticated', 'authenticated', 'vikram@crease.dev',  demo_password, now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Vikram Singh","username":"vikram_singh"}', now(), now(), '', '', '', ''),
    ('00000000-0000-0000-0000-000000000000', u_naveen,  'authenticated', 'authenticated', 'naveen@crease.dev',  demo_password, now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Naveen Chandra","username":"naveen_c"}', now(), now(), '', '', '', ''),
    ('00000000-0000-0000-0000-000000000000', u_deepak,  'authenticated', 'authenticated', 'deepak@crease.dev',  demo_password, now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Deepak Verma","username":"deepak_verma"}', now(), now(), '', '', '', ''),
    ('00000000-0000-0000-0000-000000000000', u_manoj,   'authenticated', 'authenticated', 'manoj@crease.dev',   demo_password, now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Manoj Kumar","username":"manoj_kumar"}', now(), now(), '', '', '', ''),
    ('00000000-0000-0000-0000-000000000000', u_priya,   'authenticated', 'authenticated', 'priya@crease.dev',   demo_password, now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Priya Nair","username":"priya_nair"}', now(), now(), '', '', '', ''),
    ('00000000-0000-0000-0000-000000000000', u_sneha,   'authenticated', 'authenticated', 'sneha@crease.dev',   demo_password, now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Sneha Reddy","username":"sneha_reddy"}', now(), now(), '', '', '', ''),
    ('00000000-0000-0000-0000-000000000000', u_ravi,    'authenticated', 'authenticated', 'ravi@crease.dev',    demo_password, now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Ravi Teja","username":"ravi_teja"}', now(), now(), '', '', '', ''),
    ('00000000-0000-0000-0000-000000000000', u_kiran,   'authenticated', 'authenticated', 'kiran@crease.dev',   demo_password, now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Kiran Babu","username":"kiran_babu"}', now(), now(), '', '', '', '');

  insert into auth.identities (
    id, provider_id, user_id, identity_data, provider, created_at, updated_at, last_sign_in_at
  )
  select gen_random_uuid(), u.id::text, u.id, jsonb_build_object('sub', u.id::text, 'email', u.email), 'email', now(), now(), now()
  from auth.users u
  where u.id in (u_arjun,u_rahul,u_sai,u_karthik,u_vikram,u_naveen,u_deepak,u_manoj,u_priya,u_sneha,u_ravi,u_kiran);

  -- ── Profiles (fill in demo-quality details on top of the trigger defaults) ──
  update public.profiles set bio = 'Opening batsman, loves early morning matches.', age = 27, city = 'Vijayawada', lat = 16.5062, lng = 80.6480, onboarding_completed = true where id = u_arjun;
  update public.profiles set bio = 'Fast bowler, tennis ball specialist.', age = 24, city = 'Vijayawada', lat = 16.5120, lng = 80.6350, onboarding_completed = true where id = u_rahul;
  update public.profiles set bio = 'All-rounder, plays every weekend.', age = 29, city = 'Vijayawada', lat = 16.4980, lng = 80.6600, onboarding_completed = true where id = u_sai;
  update public.profiles set bio = 'Wicketkeeper-batsman, 8 years experience.', age = 31, city = 'Vijayawada', lat = 16.5200, lng = 80.6420, onboarding_completed = true where id = u_karthik;
  update public.profiles set bio = 'Leg-spinner, competitive club player.', age = 26, city = 'Vijayawada', lat = 16.5040, lng = 80.6280, onboarding_completed = true where id = u_vikram;
  update public.profiles set bio = 'Medium pacer, weekend warrior.', age = 22, city = 'Vijayawada', lat = 16.4950, lng = 80.6510, onboarding_completed = true where id = u_naveen;
  update public.profiles set bio = 'Middle-order batsman.', age = 33, city = 'Vijayawada', lat = 16.5150, lng = 80.6550, onboarding_completed = true where id = u_deepak;
  update public.profiles set bio = 'All-rounder, captain material.', age = 28, city = 'Vijayawada', lat = 16.5080, lng = 80.6390, onboarding_completed = true where id = u_manoj;
  update public.profiles set bio = 'Off-spinner and lower order hitter.', age = 25, city = 'Vijayawada', lat = 16.5010, lng = 80.6470, onboarding_completed = true where id = u_priya;
  update public.profiles set bio = 'Opening bowler, tennis ball leagues.', age = 23, city = 'Vijayawada', lat = 16.5090, lng = 80.6330, onboarding_completed = true where id = u_sneha;
  update public.profiles set bio = 'Finisher, loves T10 cricket.', age = 30, city = 'Vijayawada', lat = 16.4990, lng = 80.6560, onboarding_completed = true where id = u_ravi;
  update public.profiles set bio = 'Occasional keeper, mostly batsman.', age = 27, city = 'Vijayawada', lat = 16.5170, lng = 80.6410, onboarding_completed = true where id = u_kiran;

  -- ── Cricket details ─────────────────────────────────────────────────
  insert into public.cricket_details (user_id, role, batting_style, bowling_style, skill_level, ball_preference, preferred_days, preferred_time, availability_status, max_travel_km) values
    (u_arjun,   'batsman',      'right_handed', 'none',   'advanced',      'both',   array['saturday','sunday'], 'morning',   'available', 10),
    (u_rahul,   'bowler',       'right_handed', 'fast',   'intermediate',  'tennis', array['sunday'],            'morning',   'available', 15),
    (u_sai,     'all_rounder',  'left_handed',  'medium', 'advanced',      'both',   array['saturday','sunday'], 'evening',   'available', 20),
    (u_karthik, 'wicket_keeper','right_handed', 'none',   'professional',  'leather',array['sunday'],            null,        'available', 25),
    (u_vikram,  'bowler',       'right_handed', 'spin',   'intermediate',  'tennis', array['friday','saturday'], 'evening',   'available', 12),
    (u_naveen,  'bowler',       'left_handed',  'medium', 'beginner',      'tennis', array['sunday'],            'morning',   'available', 8),
    (u_deepak,  'batsman',      'right_handed', 'none',   'intermediate',  'both',   array['saturday'],          'afternoon', 'unavailable', 15),
    (u_manoj,   'all_rounder',  'right_handed', 'fast',   'advanced',      'both',   array['sunday'],            'morning',   'available', 20),
    (u_priya,   'bowler',       'right_handed', 'spin',   'intermediate',  'leather',array['sunday'],            null,        'available', 10),
    (u_sneha,   'bowler',       'left_handed',  'fast',   'beginner',      'tennis', array['saturday','sunday'], 'morning',   'available', 18),
    (u_ravi,    'batsman',      'right_handed', 'none',   'professional',  'both',   array['saturday'],          'evening',   'available', 30),
    (u_kiran,   'wicket_keeper','right_handed', 'none',   'intermediate',  'tennis', array['sunday'],            'morning',   'available', 10)
  on conflict (user_id) do nothing;

  -- ── Matches ─────────────────────────────────────────────────────────
  insert into public.matches (id, creator_id, title, description, ground_name, address, city, lat, lng, match_date, start_time, format, overs, ball_type, entry_fee, players_per_team, skill_requirement, status) values
    (m_sunday,  u_arjun, 'Sunday Morning Cricket', 'Casual weekend match, all skill levels welcome. Bring your own kit if possible.', 'Benz Circle Ground', 'Benz Circle', 'Vijayawada', 16.5062, 80.6480, current_date + interval '5 days', '06:00', 't20', 20, 'tennis', 100, 11, null, 'upcoming'),
    (m_derby,   u_sai,   'Weekend Derby Match', 'Competitive intermediate+ match, tennis ball, prize for winning team.', 'PVP Siddhartha Ground', 'Kanuru', 'Vijayawada', 16.4980, 80.6600, current_date + interval '2 days', '16:00', 't10', 10, 'tennis', 150, 8, 'intermediate', 'upcoming'),
    (m_evening, u_manoj, 'Tuesday Evening Leather Ball', 'Serious leather ball practice match.', 'Indira Gandhi Stadium', 'Governorpet', 'Vijayawada', 16.5080, 80.6390, current_date + interval '10 days', '17:30', 't20', 20, 'leather', 200, 11, 'advanced', 'upcoming'),
    (m_past,    u_karthik, 'Last Sunday''s Match', 'Great match, close finish!', 'Benz Circle Ground', 'Benz Circle', 'Vijayawada', 16.5062, 80.6480, current_date - interval '7 days', '06:00', 't20', 20, 'tennis', 100, 11, null, 'completed');

  select id into t_sunday_a from public.match_teams where match_id = m_sunday and label = 'team_a';
  select id into t_sunday_b from public.match_teams where match_id = m_sunday and label = 'team_b';
  select id into t_derby_a from public.match_teams where match_id = m_derby and label = 'team_a';
  select id into t_derby_b from public.match_teams where match_id = m_derby and label = 'team_b';
  select id into t_evening_a from public.match_teams where match_id = m_evening and label = 'team_a';
  select id into t_past_a from public.match_teams where match_id = m_past and label = 'team_a';
  select id into t_past_b from public.match_teams where match_id = m_past and label = 'team_b';

  -- Sunday Morning Cricket: Team A 8/11, Team B 4/11 (needs players)
  insert into public.match_participants (match_id, team_id, user_id) values
    (m_sunday, t_sunday_a, u_arjun), (m_sunday, t_sunday_a, u_rahul), (m_sunday, t_sunday_a, u_sai),
    (m_sunday, t_sunday_a, u_karthik), (m_sunday, t_sunday_a, u_vikram), (m_sunday, t_sunday_a, u_naveen),
    (m_sunday, t_sunday_a, u_deepak), (m_sunday, t_sunday_a, u_manoj),
    (m_sunday, t_sunday_b, u_priya), (m_sunday, t_sunday_b, u_sneha), (m_sunday, t_sunday_b, u_ravi),
    (m_sunday, t_sunday_b, u_kiran)
  on conflict do nothing;
  update public.match_teams set slots_filled = 8 where id = t_sunday_a;
  update public.match_teams set slots_filled = 4 where id = t_sunday_b;

  -- Weekend Derby: Team A full (8/8) with an active waitlist, Team B 6/8
  insert into public.match_participants (match_id, team_id, user_id) values
    (m_derby, t_derby_a, u_sai), (m_derby, t_derby_a, u_vikram), (m_derby, t_derby_a, u_manoj),
    (m_derby, t_derby_a, u_ravi), (m_derby, t_derby_a, u_karthik), (m_derby, t_derby_a, u_arjun),
    (m_derby, t_derby_a, u_kiran), (m_derby, t_derby_a, u_deepak),
    (m_derby, t_derby_b, u_rahul), (m_derby, t_derby_b, u_naveen), (m_derby, t_derby_b, u_priya),
    (m_derby, t_derby_b, u_sneha) on conflict do nothing;
  update public.match_teams set slots_filled = 8 where id = t_derby_a;
  update public.match_teams set slots_filled = 4 where id = t_derby_b;

  insert into public.waitlist_entries (match_id, team_id, user_id, is_pro, created_at) values
    (m_derby, t_derby_a, u_naveen, false, now() - interval '2 hours'),
    (m_derby, t_derby_a, u_priya, true, now() - interval '1 hour')
  on conflict do nothing;

  -- Past match: both teams filled, completed
  insert into public.match_participants (match_id, team_id, user_id) values
    (m_past, t_past_a, u_karthik), (m_past, t_past_a, u_arjun), (m_past, t_past_a, u_rahul),
    (m_past, t_past_b, u_sai), (m_past, t_past_b, u_manoj), (m_past, t_past_b, u_vikram)
  on conflict do nothing;
  update public.match_teams set slots_filled = 3 where id = t_past_a;
  update public.match_teams set slots_filled = 3 where id = t_past_b;

  -- A pending join request on Sunday Morning Cricket, so the organizer dashboard has something to review
  insert into public.join_requests (match_id, team_id, requester_id, status, is_pro) values
    (m_sunday, t_sunday_b, u_deepak, 'pending', false)
  on conflict do nothing;

  -- A pending invitation ("need a bowler") on the Tuesday evening match
  insert into public.match_invitations (match_id, inviter_id, invitee_id, status, message) values
    (m_evening, u_manoj, u_rahul, 'pending', 'We need a fast bowler for Tuesday evening — you in?')
  on conflict do nothing;

  -- ── Connections ─────────────────────────────────────────────────────
  insert into public.connections (requester_id, addressee_id, status) values
    (u_arjun, u_rahul, 'accepted'),
    (u_arjun, u_sai, 'accepted'),
    (u_karthik, u_arjun, 'accepted'),
    (u_vikram, u_arjun, 'pending'),
    (u_naveen, u_sai, 'pending')
  on conflict do nothing;

  -- ── Notifications ───────────────────────────────────────────────────
  perform public.notify(u_arjun, 'join_request_received', 'New join request', 'Deepak Verma requested to join Sunday Morning Cricket.', m_sunday, u_deepak);
  perform public.notify(u_rahul, 'invitation_received', 'Match invitation', 'Manoj Kumar invited you to Tuesday Evening Leather Ball.', m_evening, u_manoj);
  perform public.notify(u_arjun, 'connection_request_received', 'New connection request', 'Vikram Singh wants to connect.', null, u_vikram);
  perform public.notify(u_sai, 'connection_request_received', 'New connection request', 'Naveen Chandra wants to connect.', null, u_naveen);
  perform public.notify(u_arjun, 'connection_request_accepted', 'Connection accepted', 'Karthik Rao accepted your connection request.', null, u_karthik);

  -- ── CREASE PRO: make Priya an active Pro subscriber for demo purposes ──
  insert into public.subscriptions (user_id, status, current_period_start, current_period_end) values
    (u_priya, 'active', now(), now() + interval '30 days');
end $$;
