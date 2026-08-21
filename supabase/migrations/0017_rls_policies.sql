-- Row Level Security policies.
--
-- These are the real permission boundary, not the frontend. In particular,
-- match_participants and join_requests have no client-facing "insert as
-- accepted" path: acceptance only ever happens inside the SECURITY DEFINER
-- functions in 0016_functions_and_triggers.sql, which is what guarantees an
-- organizer's approval can't be bypassed by a crafted client request.

-- profiles
alter table public.profiles enable row level security;

create policy "profiles readable by authenticated users"
  on public.profiles for select
  using (auth.role() = 'authenticated');

create policy "insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- cricket_details
alter table public.cricket_details enable row level security;

create policy "cricket_details readable by authenticated users"
  on public.cricket_details for select
  using (auth.role() = 'authenticated');

create policy "manage own cricket_details"
  on public.cricket_details for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- matches
alter table public.matches enable row level security;

create policy "matches readable by authenticated users"
  on public.matches for select
  using (auth.role() = 'authenticated');

create policy "create own match"
  on public.matches for insert
  with check (auth.uid() = creator_id);

create policy "creator updates match"
  on public.matches for update
  using (auth.uid() = creator_id)
  with check (auth.uid() = creator_id);

create policy "creator deletes match"
  on public.matches for delete
  using (auth.uid() = creator_id);

-- match_teams (read-only from the client; slot counts only change inside functions)
alter table public.match_teams enable row level security;

create policy "match_teams readable by authenticated users"
  on public.match_teams for select
  using (auth.role() = 'authenticated');

-- match_participants
alter table public.match_participants enable row level security;

create policy "match_participants readable by authenticated users"
  on public.match_participants for select
  using (auth.role() = 'authenticated');

-- No direct INSERT policy: rows are created only by accept_join_request() /
-- accept_invitation(), which run as SECURITY DEFINER and bypass RLS.
-- No direct DELETE policy either: removal goes through remove_participant().

-- join_requests
alter table public.join_requests enable row level security;

create policy "requester views own requests"
  on public.join_requests for select
  using (auth.uid() = requester_id);

create policy "organizer views requests for own match"
  on public.join_requests for select
  using (exists (
    select 1 from public.matches m where m.id = join_requests.match_id and m.creator_id = auth.uid()
  ));

create policy "authenticated user creates a join request"
  on public.join_requests for insert
  with check (auth.uid() = requester_id);

-- No UPDATE policy: status transitions (accepted/rejected/cancelled) only
-- happen inside accept_join_request()/reject_join_request()/cancel_join_request().

-- match_invitations
alter table public.match_invitations enable row level security;

create policy "invitee views own invitations"
  on public.match_invitations for select
  using (auth.uid() = invitee_id);

create policy "inviter views sent invitations"
  on public.match_invitations for select
  using (auth.uid() = inviter_id);

create policy "organizer creates invitation"
  on public.match_invitations for insert
  with check (
    auth.uid() = inviter_id
    and exists (select 1 from public.matches m where m.id = match_invitations.match_id and m.creator_id = auth.uid())
  );

-- No UPDATE policy: accept/decline only happen inside accept_invitation()/decline_invitation().

-- waitlist_entries (read-only; writes only happen inside functions)
alter table public.waitlist_entries enable row level security;

create policy "user views own waitlist entry"
  on public.waitlist_entries for select
  using (auth.uid() = user_id);

create policy "organizer views team waitlist"
  on public.waitlist_entries for select
  using (exists (
    select 1 from public.matches m where m.id = waitlist_entries.match_id and m.creator_id = auth.uid()
  ));

-- connections
alter table public.connections enable row level security;

create policy "parties view own connection"
  on public.connections for select
  using (auth.uid() = requester_id or auth.uid() = addressee_id);

create policy "create connection request"
  on public.connections for insert
  with check (auth.uid() = requester_id);

create policy "addressee responds to connection request"
  on public.connections for update
  using (auth.uid() = addressee_id and status = 'pending')
  with check (status in ('accepted', 'rejected'));

create policy "either party removes an accepted connection"
  on public.connections for delete
  using (auth.uid() = requester_id or auth.uid() = addressee_id);

-- notifications
alter table public.notifications enable row level security;

create policy "user views own notifications"
  on public.notifications for select
  using (auth.uid() = user_id);

create policy "user marks own notification read"
  on public.notifications for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- No INSERT policy: notifications are only created by the notify() helper
-- inside SECURITY DEFINER functions.

-- subscriptions (written only by the Razorpay webhook route using the service-role key)
alter table public.subscriptions enable row level security;

create policy "user views own subscription"
  on public.subscriptions for select
  using (auth.uid() = user_id);

-- payments (written only by the Razorpay routes using the service-role key)
alter table public.payments enable row level security;

create policy "user views own payments"
  on public.payments for select
  using (auth.uid() = user_id);

-- removal_records
alter table public.removal_records enable row level security;

create policy "affected user views own removal"
  on public.removal_records for select
  using (auth.uid() = removed_user_id);

create policy "organizer views match removals"
  on public.removal_records for select
  using (exists (
    select 1 from public.matches m where m.id = removal_records.match_id and m.creator_id = auth.uid()
  ));
