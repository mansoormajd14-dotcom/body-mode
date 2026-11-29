
create table if not exists public.ai_coach_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id)
    on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null
    check (char_length(content) between 1 and 8000),
  created_at timestamptz not null default now()
);

create index if not exists ai_coach_messages_user_time
  on public.ai_coach_messages(user_id, created_at desc);

alter table public.ai_coach_messages
  enable row level security;

revoke all on public.ai_coach_messages from anon;
revoke all on public.ai_coach_messages from authenticated;

grant select on public.ai_coach_messages to authenticated;

drop policy if exists "coach_select_own"
  on public.ai_coach_messages;

create policy "coach_select_own"
  on public.ai_coach_messages
  for select
  to authenticated
  using (user_id = (select auth.uid()));

-- Writing is performed only by the authenticated Edge Function
-- using its server-side service-role client.
-- Never expose the service-role key in browser code.
