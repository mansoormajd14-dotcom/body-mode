begin;

create table public.training_center_entries (
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  kind text not null check (kind in ('meal', 'targets', 'measurement', 'recovery', 'grocery', 'skill')),
  entry_key text not null check (char_length(entry_key) between 1 and 100),
  payload jsonb not null check (jsonb_typeof(payload) = 'object' and octet_length(payload::text) <= 2048),
  primary key (user_id, kind, entry_key)
);

alter table public.training_center_entries enable row level security;
revoke all on public.training_center_entries from public, anon, authenticated;
grant select, insert, update, delete on public.training_center_entries to authenticated;

create policy "Members read their training entries"
  on public.training_center_entries for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Members add their training entries"
  on public.training_center_entries for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and public.bodymode_can_open_course(case
      when kind in ('recovery', 'grocery', 'skill') then 'premium'
      when kind = 'measurement' then 'pro'
      else 'beginner'
    end)
  );

create policy "Members update their training entries"
  on public.training_center_entries for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and public.bodymode_can_open_course(case
      when kind in ('recovery', 'grocery', 'skill') then 'premium'
      when kind = 'measurement' then 'pro'
      else 'beginner'
    end)
  );

create policy "Members delete their training entries"
  on public.training_center_entries for delete to authenticated
  using (user_id = (select auth.uid()));

commit;
