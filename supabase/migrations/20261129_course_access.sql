-- Course entitlements are written only by trusted server-side payment code.
-- Free-access emails are stored only in the private schema and are checked
-- against confirmed Supabase users. Do not put customer emails in this file.

create schema if not exists private;

create table if not exists private.course_free_access (
  email text primary key check (email = lower(btrim(email))),
  note text not null default 'complimentary access',
  created_at timestamptz not null default now()
);
alter table private.course_free_access enable row level security;
revoke all on private.course_free_access from public, anon, authenticated;

create table if not exists public.course_entitlements (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text not null check (plan in ('beginner', 'pro', 'premium')),
  status text not null check (status in ('active', 'trialing', 'past_due', 'cancelled', 'expired')),
  provider text not null,
  provider_subscription_id text unique,
  current_period_end timestamptz,
  updated_at timestamptz not null default now()
);
alter table public.course_entitlements enable row level security;
revoke all on public.course_entitlements from anon, authenticated;
grant select on public.course_entitlements to authenticated;
drop policy if exists "users read own course entitlement" on public.course_entitlements;
create policy "users read own course entitlement"
  on public.course_entitlements for select to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.has_course_access()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    exists (
      select 1
      from private.course_free_access f
      join auth.users u on lower(u.email) = f.email
      where u.id = (select auth.uid())
        and u.email_confirmed_at is not null
    )
    or exists (
      select 1 from public.course_entitlements e
      where e.user_id = (select auth.uid())
        and e.status in ('active', 'trialing')
        and (e.current_period_end is null or e.current_period_end > now())
    ), false
  );
$$;
revoke all on function public.has_course_access() from public, anon;
grant execute on function public.has_course_access() to authenticated;
