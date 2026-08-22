-- Require UPI transaction ID when joiner claims match fee paid

alter table public.join_requests
  add column if not exists fee_txn_id text;

comment on column public.join_requests.fee_txn_id is
  'UPI / bank transaction reference entered by the joiner when claiming payment.';

-- Replace mark_join_fee_paid to require a non-empty transaction id
drop function if exists public.mark_join_fee_paid(uuid);

create or replace function public.mark_join_fee_paid(p_request_id uuid, p_txn_id text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_req public.join_requests%rowtype;
  v_txn text;
begin
  v_txn := trim(coalesce(p_txn_id, ''));
  if length(v_txn) < 6 then
    raise exception 'Enter a valid UPI transaction ID (at least 6 characters)';
  end if;
  if length(v_txn) > 64 then
    raise exception 'Transaction ID is too long';
  end if;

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
  set fee_status = 'claimed_paid',
      fee_txn_id = v_txn
  where id = p_request_id;
end;
$$;

revoke all on function public.mark_join_fee_paid(uuid, text) from public;
grant execute on function public.mark_join_fee_paid(uuid, text) to authenticated;
