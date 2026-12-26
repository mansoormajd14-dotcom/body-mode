begin;
do $$ begin
 if not exists(select from pg_policies where schemaname='public' and tablename='training_center_entries' and policyname='bm_free_insert_202612') then
 create policy bm_free_insert_202612 on public.training_center_entries for insert to authenticated with check (user_id=auth.uid());
 end if;
 if not exists(select from pg_policies where schemaname='public' and tablename='training_center_entries' and policyname='bm_free_update_202612') then
 create policy bm_free_update_202612 on public.training_center_entries for update to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
 end if;
end $$;
commit;
