-- Opt-in private squads. Keep disabled until reviewed and tested in staging.
create table public.bm_squads (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users on delete cascade,
 invite uuid not null unique default gen_random_uuid(),
 expires timestamptz not null default now()+interval '7 days',
 event_at timestamptz,
 goal int not null check(goal between 1 and 140)
);
create table public.bm_squad_members (
 squad uuid references public.bm_squads on delete cascade,
 uid uuid references auth.users on delete cascade,
 alias uuid not null default gen_random_uuid() unique,
 accepted boolean not null default false,
 active_until timestamptz,
 track_id text check(track_id ~ '^[0-9A-Za-z]{22}$'),
 days int not null default 0 check(days between 0 and 7),
 updated timestamptz not null default now(),
 primary key(squad,uid)
);
create table public.bm_cheers (
 sender uuid references public.bm_squad_members(alias) on delete cascade,
 recipient uuid references public.bm_squad_members(alias) on delete cascade,
 primary key(sender, recipient)
);
alter table public.bm_cheers enable row level security;
revoke all on public.bm_cheers from public,anon,authenticated;
alter table public.bm_squads enable row level security;
alter table public.bm_squad_members enable row level security;
revoke all on public.bm_squads,public.bm_squad_members from public,anon,authenticated;
alter table public.bm_squads add column if not exists streak_days integer not null default 0;
alter table public.bm_squads add column if not exists last_checkin date;
create function public.bm_team(action text, room uuid default null, target uuid default null, value int default 0)
returns jsonb language plpgsql security definer set search_path='' as $$
declare utc_day date := (now() at time zone 'UTC')::date; mine uuid; me uuid:=auth.uid(); team public.bm_squads; result jsonb;
begin
 if me is null then raise exception 'Login required'; end if;
 if action='list' then
  return coalesce((select jsonb_agg(jsonb_build_object('room',s.id,'accepted',m.accepted,'owner',s.owner_id=me)) from public.bm_squads s join public.bm_squad_members m on m.squad=s.id where m.uid=me),'[]'::jsonb);
 end if;
 if action in ('create','join') then
  if (select count(*) from public.bm_squad_members where uid=me)>=10 then raise exception 'Membership limit'; end if;
  if action='create' then
   insert into public.bm_squads(owner_id,goal) values(me,value) returning * into team;
  else
   select * into team from public.bm_squads where invite=target and expires>now() for update;
   if team.id is null or (select count(*) from public.bm_squad_members where squad=team.id)>=20 then raise exception 'Invitation unavailable'; end if;
  end if;
  insert into public.bm_squad_members(squad,uid,accepted) values(team.id,me,action='create') on conflict do nothing;
  return to_jsonb(team.id);
 end if;
 select * into team from public.bm_squads where id=room for update;
 if team.id is null then raise exception 'Missing squad'; end if;
 if action='leave' then
  if team.owner_id=me then delete from public.bm_squads where id=room;
  else delete from public.bm_squad_members where uid=me and squad=room;end if;
  return 'true'::jsonb;
 end if;
 if not exists(select 1 from public.bm_squad_members where squad=room and uid=me and accepted) then raise exception 'Access denied';end if;
 select alias into mine from public.bm_squad_members where uid=me and squad=room;
 if action='cheer' and mine<>target and exists(select 1 from public.bm_squad_members where squad=room and alias=target and accepted) then
  delete from public.bm_cheers where sender=mine and recipient=target;
  if not found then insert into public.bm_cheers values(mine,target); end if;
 end if;
 if team.owner_id=me then
  if action='event' and value between 0 and 8760 then
    update public.bm_squads set event_at=case when value=0 then null else now()+value*interval '1 hour' end where id=room returning * into team;
  elsif action='accept' then update public.bm_squad_members set accepted=true where squad=room and alias=target;
  elsif action='remove' then delete from public.bm_squad_members where squad=room and alias=target and uid<>me;
  elsif action='rotate' then update public.bm_squads set invite=gen_random_uuid(),expires=now()+interval '7 days' where id=room returning * into team;end if;
 end if;
 -- A single aggregate, with no member history. The room row is locked above.
 if action='checkin' and team.last_checkin is distinct from utc_day then
   update public.bm_squads set streak_days=case when last_checkin=utc_day-1 then streak_days+1 else 1 end,
     last_checkin=utc_day where id=room returning * into team;
 end if;
 if action='score' then update public.bm_squad_members set days=value,updated=now() where uid=me and squad=room;
 elsif action='live' then update public.bm_squad_members set active_until=case when value=1 then now()+interval '30 minutes' else null end where uid=me and squad=room;end if;
 select jsonb_agg(jsonb_build_object('alias',alias,'track',track_id,'cheers',(select count(*) from public.bm_cheers where recipient=alias),'me',uid=me,'accepted',accepted,'live',coalesce(active_until>now(),false),'days',case when updated>now()-interval '7 days' then days else 0 end,'updated',updated)) into result from public.bm_squad_members where squad=room and (accepted or team.owner_id=me);
 return jsonb_build_object('streak',case when team.last_checkin>=utc_day-1 then team.streak_days else 0 end,
 'checked',coalesce(team.last_checkin=utc_day,false),'goal',team.goal,'event',team.event_at,'invite',case when team.owner_id=me and team.expires>now() then team.invite end,'members',result);
end $$;
revoke all on function public.bm_team(text,uuid,uuid,int) from public,anon;
grant execute on function public.bm_team(text,uuid,uuid,int) to authenticated;


-- One optional Spotify track link per accepted member. Leaving clears the pick.
create function public.bm_team_pick(room_id uuid, track text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Login required'; end if;
  if track is not null and track !~ '^[0-9A-Za-z]{22}$' then raise exception 'Invalid track'; end if;
  update public.bm_squad_members set track_id=track where squad=room_id and uid=auth.uid() and accepted;
  if not found then raise exception 'Access denied'; end if;
  return true;
end
$$;
revoke all on function public.bm_team_pick(uuid,text) from public,anon;
grant execute on function public.bm_team_pick(uuid,text) to authenticated;
