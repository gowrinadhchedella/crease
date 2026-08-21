-- subscriptions: CREASE PRO membership state

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  status subscription_status not null default 'active',
  razorpay_subscription_id text,
  current_period_start timestamptz not null default now(),
  current_period_end timestamptz not null,
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger subscriptions_set_updated_at
  before update on public.subscriptions
  for each row execute function public.set_updated_at();

create index subscriptions_user_status_idx on public.subscriptions (user_id, status);

-- Keep profiles.is_pro in sync whenever a subscription's status changes.
create or replace function public.sync_profile_pro_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.profiles
  set is_pro = exists (
    select 1 from public.subscriptions s
    where s.user_id = coalesce(new.user_id, old.user_id)
      and s.status = 'active'
      and s.current_period_end > now()
  )
  where id = coalesce(new.user_id, old.user_id);
  return coalesce(new, old);
end;
$$;

create trigger subscriptions_sync_pro_status
  after insert or update or delete on public.subscriptions
  for each row execute function public.sync_profile_pro_status();
