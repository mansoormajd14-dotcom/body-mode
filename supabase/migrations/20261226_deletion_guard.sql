begin;

-- These records may not have a user UUID foreign key. Only remove an
-- email-based grant for a confirmed address, in the same transaction.
create or replace function private.bm_clear_member_data()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.email_confirmed_at is not null and old.email is not null then
    delete from private.course_free_access where email=lower(btrim(old.email));
  end if;
  if pg_catalog.to_regclass('public.fitness_profiles') is not null then
    delete from public.fitness_profiles where user_id=old.id;
  end if;
  return old;
end
$$;
revoke all on function private.bm_clear_member_data() from public,anon,authenticated;
drop trigger if exists bm_clear_member_data on auth.users;
create trigger bm_clear_member_data before delete on auth.users
for each row execute function private.bm_clear_member_data();

-- The FK cascade runs in the Auth deletion transaction. A checkout which
-- won the race to insert/update its billing row must never be orphaned.
create or replace function private.bm_guard_billing_delete()
returns trigger language plpgsql set search_path = '' as $$
begin
  if old.subscription_id is null or old.state not in ('CANCELLED','EXPIRED') then
    raise exception 'Billing is not settled' using errcode = '23514';
  end if;
  return old;
end
$$;
revoke all on function private.bm_guard_billing_delete() from public,anon,authenticated;
drop trigger if exists bm_guard_billing_delete on public.bm_paypal;
create trigger bm_guard_billing_delete before delete on public.bm_paypal
for each row execute function private.bm_guard_billing_delete();

-- Only the server may read the snapshot. A missing migration or disabled
-- trigger must stop the handler before it calls a payment provider.
create or replace function public.bm_deletion_snapshot(uid uuid)
returns table(subscription_id text, plan_id text, revision bigint)
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (
    select 1 from pg_catalog.pg_trigger
    where tgrelid='public.bm_paypal'::regclass
      and tgname='bm_guard_billing_delete' and tgenabled in ('O','A')
  ) then
    raise exception 'Billing deletion guard missing';
  end if;
  if not exists (
    select 1 from pg_catalog.pg_trigger
    where tgrelid='auth.users'::regclass and tgname='bm_clear_member_data'
      and tgenabled in ('O','A')
  ) then
    raise exception 'Member cleanup trigger missing';
  end if;
  if exists (
    select 1 from public.course_entitlements e
    where e.user_id=uid and e.provider='paypal' and e.status in ('active','trialing','past_due')
      and not exists (select 1 from public.bm_paypal p
                      where p.user_id=e.user_id and p.subscription_id=e.provider_subscription_id)
  ) then
    raise exception 'Unmatched PayPal entitlement';
  end if;
  return query select p.subscription_id,p.plan_id,p.revision
    from public.bm_paypal p where p.user_id=uid;
end
$$;
revoke all on function public.bm_deletion_snapshot(uuid) from public,anon,authenticated;
grant execute on function public.bm_deletion_snapshot(uuid) to service_role;
commit;
