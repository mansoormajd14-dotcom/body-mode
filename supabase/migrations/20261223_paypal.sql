begin;
create table if not exists public.bm_paypal (
 user_id uuid primary key references auth.users(id) on delete cascade,
 plan text not null check(plan in ('beginner','pro','premium')),
 plan_id text not null, subscription_id text unique, attempt uuid not null,
 approval text, blocked boolean not null default false,
 state text not null default 'CREATING', revision bigint not null default 0
);
alter table public.bm_paypal enable row level security;
revoke all on public.bm_paypal from public,anon,authenticated;
grant select,insert,update on public.bm_paypal to service_role;
create or replace function public.bm_sync_paypal(uid uuid,sid text,rev bigint,st text,paid_until timestamptz,block_sale boolean)
returns boolean language plpgsql security definer set search_path='' as $$
declare tier text; frozen boolean;
begin
 update public.bm_paypal set state=st,blocked=blocked or block_sale,revision=revision+1
 where user_id=uid and subscription_id=sid and revision=rev
 returning plan,blocked into tier,frozen;
 if not found then return false; end if;
 if st='ACTIVE' and not frozen and paid_until>now() and paid_until<=now()+interval '32 days' then
  insert into public.course_entitlements(user_id,plan,status,provider,provider_subscription_id,current_period_end)
  values(uid,tier,'active','paypal',sid,paid_until)
  on conflict(user_id) do update set plan=tier,status='active',provider='paypal',provider_subscription_id=sid,current_period_end=paid_until,updated_at=now()
  where course_entitlements.provider='paypal' or course_entitlements.current_period_end<=now() or course_entitlements.status in ('cancelled','expired');
 else
  update public.course_entitlements set status='expired',current_period_end=now(),updated_at=now()
   where user_id=uid and provider='paypal' and provider_subscription_id=sid;
 end if;
 return true;
end $$;
revoke all on function public.bm_sync_paypal(uuid,text,bigint,text,timestamptz,boolean) from public,anon,authenticated;
grant execute on function public.bm_sync_paypal(uuid,text,bigint,text,timestamptz,boolean) to service_role;


-- Separate existing free/other-provider access from refreshed PayPal access.
create or replace function public.bodymode_non_paypal_access(requested_plan text)
returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from private.course_free_access f join auth.users u on lower(u.email)=f.email where u.id=auth.uid() and u.email_confirmed_at is not null)
 or (not exists(select 1 from public.course_entitlements where user_id=auth.uid() and provider='paypal')
 and public.bodymode_can_open_course(requested_plan))
$$;
revoke all on function public.bodymode_non_paypal_access(text) from public,anon;
grant execute on function public.bodymode_non_paypal_access(text) to authenticated;
-- Paid access is evaluated on each protected database write, including after expiry.
create or replace function public.bm_paid_access(requested_plan text)
returns boolean language sql stable security definer set search_path='' as $$
 select public.bodymode_non_paypal_access(requested_plan) or exists (
  select 1 from public.course_entitlements e join public.bm_paypal p on p.user_id=e.user_id and p.subscription_id=e.provider_subscription_id
  where e.user_id=auth.uid() and e.provider='paypal' and e.status='active' and p.state='ACTIVE' and not p.blocked
  and e.current_period_end>now() and e.plan=p.plan and array_position(array['beginner','pro','premium'],e.plan)>=array_position(array['beginner','pro','premium'],requested_plan)
 )
$$;
revoke all on function public.bm_paid_access(text) from public,anon;
grant execute on function public.bm_paid_access(text) to authenticated;
alter policy "Members add their training entries" on public.training_center_entries with check (user_id=auth.uid() and public.bm_paid_access(case when kind in ('recovery','grocery','skill') then 'premium' when kind='measurement' then 'pro' else 'beginner' end));
alter policy "Members update their training entries" on public.training_center_entries with check (user_id=auth.uid() and public.bm_paid_access(case when kind in ('recovery','grocery','skill') then 'premium' when kind='measurement' then 'pro' else 'beginner' end));
commit;
