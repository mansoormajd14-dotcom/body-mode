create table if not exists public.community_posts (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1200),
  created_at timestamptz not null default now()
);
create index if not exists community_posts_recent on public.community_posts(created_at desc);

create table if not exists public.community_comments (
  id bigint generated always as identity primary key,
  post_id bigint not null references public.community_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 800),
  created_at timestamptz not null default now()
);
create index if not exists community_comments_post_time on public.community_comments(post_id, created_at asc);

alter table public.community_posts enable row level security;
alter table public.community_comments enable row level security;
revoke all on public.community_posts, public.community_comments from anon;
grant select, insert, delete on public.community_posts, public.community_comments to authenticated;
grant usage, select on sequence public.community_posts_id_seq, public.community_comments_id_seq to authenticated;

drop policy if exists "members read community posts" on public.community_posts;
create policy "members read community posts" on public.community_posts
  for select to authenticated using (true);
drop policy if exists "members create own community posts" on public.community_posts;
create policy "members create own community posts" on public.community_posts
  for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "members delete own community posts" on public.community_posts;
create policy "members delete own community posts" on public.community_posts
  for delete to authenticated using (user_id = (select auth.uid()));

drop policy if exists "members read community comments" on public.community_comments;
create policy "members read community comments" on public.community_comments
  for select to authenticated using (true);
drop policy if exists "members reply as themselves" on public.community_comments;
create policy "members reply as themselves" on public.community_comments
  for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "members delete own replies" on public.community_comments;
create policy "members delete own replies" on public.community_comments
  for delete to authenticated using (user_id = (select auth.uid()));
