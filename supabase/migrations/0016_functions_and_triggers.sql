-- Join-request / invitation / waitlist / removal logic.
--
-- All mutations that touch match_teams.slots_filled go through these
-- SECURITY DEFINER functions so the "read slots_filled, decide, write" cycle
-- happens inside a single transaction. The actual overbooking guard is the
-- conditional UPDATE in try_fill_slot(): under concurrent access, Postgres
-- row-locks match_teams on the first writer and the second writer's WHERE
-- clause is re-evaluated against the committed row, so at most one caller
-- ever wins the last slot.

create or replace function public.try_fill_slot(p_team_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_new_count integer;
begin
  update public.match_teams
  set slots_filled = slots_filled + 1
  where id = p_team_id and slots_filled < slots_total
  returning slots_filled into v_new_count;

  return v_new_count; -- null means the team was already full
end;
$$;

create or replace function public.notify(
  p_user_id uuid,
  p_type notification_type,
  p_title text,
  p_body text default null,
  p_match_id uuid default null,
  p_related_user_id uuid default null,
  p_link_url text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.notifications (user_id, type, title, body, related_match_id, related_user_id, link_url)
  values (p_user_id, p_type, p_title, p_body, p_match_id, p_related_user_id, p_link_url);
end;
$$;

-- Organizer accepts a pending join request.
create or replace function public.accept_join_request(p_request_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_request public.join_requests;
  v_match public.matches;
  v_new_count integer;
  v_team_full boolean;
begin
  select * into v_request from public.join_requests where id = p_request_id for update;
  if v_request.id is null then
    raise exception 'Join request not found';
  end if;
  if v_request.status <> 'pending' then
    raise exception 'This request has already been decided';
  end if;

  select * into v_match from public.matches where id = v_request.match_id;
  if v_match.creator_id <> auth.uid() then
    raise exception 'Only the match organizer can accept join requests';
  end if;

  v_new_count := public.try_fill_slot(v_request.team_id);

  if v_new_count is null then
    -- Team filled concurrently: move the requester to the waitlist instead.
    insert into public.waitlist_entries (match_id, team_id, user_id, is_pro)
    values (v_request.match_id, v_request.team_id, v_request.requester_id, v_request.is_pro)
    on conflict (team_id, user_id) do nothing;

    update public.join_requests set status = 'rejected', decided_at = now() where id = p_request_id;

    perform public.notify(
      v_request.requester_id, 'waitlist_slot_opened', 'Team filled just before your request',
      'The team filled up right before your request was accepted, so you were added to the waitlist instead.',
      v_request.match_id
    );

    return 'moved_to_waitlist';
  end if;

  insert into public.match_participants (match_id, team_id, user_id)
  values (v_request.match_id, v_request.team_id, v_request.requester_id);

  update public.join_requests set status = 'accepted', decided_at = now() where id = p_request_id;

  perform public.notify(
    v_request.requester_id, 'join_request_accepted', 'You''re in!',
    'Your request to join ' || v_match.title || ' was accepted.', v_request.match_id
  );

  select slots_filled = slots_total into v_team_full from public.match_teams where id = v_request.team_id;
  if v_team_full then
    perform public.notify(
      v_match.creator_id, 'team_full', 'Team complete!',
      'A team for ' || v_match.title || ' is now full.', v_request.match_id
    );
  end if;

  return 'accepted';
end;
$$;

create or replace function public.reject_join_request(p_request_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_request public.join_requests;
  v_match public.matches;
begin
  select * into v_request from public.join_requests where id = p_request_id for update;
  if v_request.id is null then
    raise exception 'Join request not found';
  end if;
  if v_request.status <> 'pending' then
    raise exception 'This request has already been decided';
  end if;

  select * into v_match from public.matches where id = v_request.match_id;
  if v_match.creator_id <> auth.uid() then
    raise exception 'Only the match organizer can reject join requests';
  end if;

  update public.join_requests set status = 'rejected', decided_at = now() where id = p_request_id;

  perform public.notify(
    v_request.requester_id, 'join_request_rejected', 'Join request declined',
    'Your request to join ' || v_match.title || ' was not accepted.', v_request.match_id
  );
end;
$$;

create or replace function public.cancel_join_request(p_request_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_request public.join_requests;
begin
  select * into v_request from public.join_requests where id = p_request_id for update;
  if v_request.id is null then
    raise exception 'Join request not found';
  end if;
  if v_request.requester_id <> auth.uid() then
    raise exception 'You can only cancel your own request';
  end if;
  if v_request.status <> 'pending' then
    raise exception 'This request has already been decided';
  end if;

  update public.join_requests set status = 'cancelled', decided_at = now() where id = p_request_id;
end;
$$;

-- Invitee accepts an organizer's invitation.
create or replace function public.accept_invitation(p_invitation_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_invite public.match_invitations;
  v_match public.matches;
  v_team_id uuid;
  v_new_count integer;
begin
  select * into v_invite from public.match_invitations where id = p_invitation_id for update;
  if v_invite.id is null then
    raise exception 'Invitation not found';
  end if;
  if v_invite.invitee_id <> auth.uid() then
    raise exception 'You can only respond to your own invitations';
  end if;
  if v_invite.status <> 'pending' then
    raise exception 'This invitation has already been decided';
  end if;

  select * into v_match from public.matches where id = v_invite.match_id;

  v_team_id := v_invite.team_id;
  if v_team_id is null then
    select id into v_team_id from public.match_teams
    where match_id = v_invite.match_id
    order by slots_filled asc
    limit 1;
  end if;

  v_new_count := public.try_fill_slot(v_team_id);

  if v_new_count is null then
    insert into public.waitlist_entries (match_id, team_id, user_id, is_pro)
    select v_invite.match_id, v_team_id, v_invite.invitee_id, coalesce(p.is_pro, false)
    from public.profiles p where p.id = v_invite.invitee_id
    on conflict (team_id, user_id) do nothing;

    update public.match_invitations set status = 'accepted', decided_at = now() where id = p_invitation_id;

    perform public.notify(
      v_invite.inviter_id, 'invitation_accepted', 'Invitation accepted (waitlisted)',
      'The team filled up, so the invited player was added to the waitlist.', v_invite.match_id
    );

    return 'moved_to_waitlist';
  end if;

  insert into public.match_participants (match_id, team_id, user_id)
  values (v_invite.match_id, v_team_id, v_invite.invitee_id);

  update public.match_invitations set status = 'accepted', decided_at = now() where id = p_invitation_id;

  perform public.notify(
    v_invite.inviter_id, 'invitation_accepted', 'Invitation accepted',
    'Your invitation to ' || v_match.title || ' was accepted.', v_invite.match_id, v_invite.invitee_id
  );

  return 'accepted';
end;
$$;

create or replace function public.decline_invitation(p_invitation_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_invite public.match_invitations;
begin
  select * into v_invite from public.match_invitations where id = p_invitation_id for update;
  if v_invite.id is null then
    raise exception 'Invitation not found';
  end if;
  if v_invite.invitee_id <> auth.uid() then
    raise exception 'You can only respond to your own invitations';
  end if;
  if v_invite.status <> 'pending' then
    raise exception 'This invitation has already been decided';
  end if;

  update public.match_invitations set status = 'declined', decided_at = now() where id = p_invitation_id;

  perform public.notify(
    v_invite.inviter_id, 'invitation_declined', 'Invitation declined',
    null, v_invite.match_id, v_invite.invitee_id
  );
end;
$$;

-- Remove a participant (self-leave or organizer removal). Frees the slot and
-- surfaces the next waitlisted player as a new pending join request — the
-- organizer must still approve them, matching "organizer always has final say".
create or replace function public.remove_participant(p_participant_id uuid, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_participant public.match_participants;
  v_match public.matches;
  v_next public.waitlist_entries;
  v_is_self boolean;
begin
  select * into v_participant from public.match_participants where id = p_participant_id for update;
  if v_participant.id is null then
    raise exception 'Participant not found';
  end if;

  select * into v_match from public.matches where id = v_participant.match_id;
  v_is_self := (auth.uid() = v_participant.user_id);

  if not v_is_self and v_match.creator_id <> auth.uid() then
    raise exception 'Only the match organizer can remove other players';
  end if;

  delete from public.match_participants where id = p_participant_id;

  update public.match_teams
  set slots_filled = greatest(slots_filled - 1, 0)
  where id = v_participant.team_id;

  if not v_is_self then
    insert into public.removal_records (match_id, removed_user_id, removed_by_id, reason)
    values (v_participant.match_id, v_participant.user_id, auth.uid(), p_reason);

    perform public.notify(
      v_participant.user_id, 'removed_from_match', 'Removed from match',
      coalesce(p_reason, 'You were removed from ' || v_match.title || '.'), v_participant.match_id
    );
  end if;

  -- Promote the top of the waitlist by creating a new pending join request.
  select * into v_next from public.waitlist_entries
  where team_id = v_participant.team_id
  order by is_pro desc, created_at asc
  limit 1
  for update skip locked;

  if found then
    delete from public.waitlist_entries where id = v_next.id;

    insert into public.join_requests (match_id, team_id, requester_id, status, is_pro)
    values (v_next.match_id, v_next.team_id, v_next.user_id, 'pending', v_next.is_pro)
    on conflict (match_id, requester_id) where status = 'pending' do nothing;

    perform public.notify(
      v_next.user_id, 'waitlist_slot_opened', 'A slot opened up',
      'A spot opened up in ' || v_match.title || '. Your request is now pending the organizer''s review.',
      v_next.match_id
    );
  end if;
end;
$$;

-- Organizer cancels an entire match; notify every participant.
create or replace function public.cancel_match(p_match_id uuid, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_match public.matches;
  v_participant record;
begin
  select * into v_match from public.matches where id = p_match_id for update;
  if v_match.id is null then
    raise exception 'Match not found';
  end if;
  if v_match.creator_id <> auth.uid() then
    raise exception 'Only the match organizer can cancel this match';
  end if;

  update public.matches
  set status = 'cancelled', cancellation_reason = p_reason
  where id = p_match_id;

  for v_participant in
    select distinct user_id from public.match_participants where match_id = p_match_id
  loop
    perform public.notify(
      v_participant.user_id, 'match_cancelled', 'Match cancelled',
      coalesce(p_reason, v_match.title || ' has been cancelled by the organizer.'), p_match_id
    );
  end loop;
end;
$$;
