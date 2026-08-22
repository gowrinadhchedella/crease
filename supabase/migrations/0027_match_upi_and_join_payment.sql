-- Creator UPI for match fees + join-request fee payment tracking

alter table public.matches
  add column if not exists upi_id text;

comment on column public.matches.upi_id is
  'Organizer UPI ID used to collect entry fee from joiners (direct UPI, not Razorpay).';

-- Text column (not the payments.payment_status enum) to avoid name clash.
alter table public.join_requests
  add column if not exists fee_status text not null default 'not_required';

alter table public.join_requests
  drop constraint if exists join_requests_fee_status_check;

alter table public.join_requests
  add constraint join_requests_fee_status_check
  check (fee_status in ('not_required', 'unpaid', 'claimed_paid', 'confirmed'));

comment on column public.join_requests.fee_status is
  'Match-fee payment state for this join request: not_required | unpaid | claimed_paid | confirmed';

create index if not exists join_requests_fee_status_idx
  on public.join_requests (fee_status)
  where status = 'pending';

-- Additive notification types for join confirmation + fee claimed
alter type notification_type add value if not exists 'join_request_sent';
alter type notification_type add value if not exists 'match_fee_claimed';

-- Joiner marks fee as paid (claimed); only unpaid -> claimed_paid
create or replace function public.mark_join_fee_paid(p_request_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_req public.join_requests%rowtype;
begin
  select * into v_req from public.join_requests where id = p_request_id for update;
  if not found then
    raise exception 'Join request not found';
  end if;
  if v_req.requester_id <> auth.uid() then
    raise exception 'Not authorized';
  end if;
  if v_req.status <> 'pending' then
    raise exception 'Request is no longer pending';
  end if;
  if v_req.fee_status <> 'unpaid' then
    raise exception 'Fee is not awaiting payment';
  end if;

  update public.join_requests
  set fee_status = 'claimed_paid'
  where id = p_request_id;
end;
$$;

revoke all on function public.mark_join_fee_paid(uuid) from public;
grant execute on function public.mark_join_fee_paid(uuid) to authenticated;
