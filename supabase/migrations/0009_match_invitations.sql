-- match_invitations: organizer invites a specific player

create table public.match_invitations (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  team_id uuid references public.match_teams(id) on delete cascade,
  inviter_id uuid not null references public.profiles(id) on delete cascade,
  invitee_id uuid not null references public.profiles(id) on delete cascade,
  status invitation_status not null default 'pending',
  message text,
  created_at timestamptz not null default now(),
  decided_at timestamptz
);

create unique index match_invitations_one_pending
  on public.match_invitations (match_id, invitee_id)
  where status = 'pending';

create index match_invitations_invitee_idx on public.match_invitations (invitee_id);
create index match_invitations_inviter_idx on public.match_invitations (inviter_id);
