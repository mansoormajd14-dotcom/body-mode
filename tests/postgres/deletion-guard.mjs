// Run from the repo root. Dependencies stay in a disposable local directory:
//   mkdir db-scratch
//   cd db-scratch
//   pnpm init
//   pnpm add --ignore-scripts --store-dir=.store --node-linker=hoisted @electric-sql/pglite@0.6.4
//   cd ..
//   node --test tests/postgres/deletion-guard.mjs
//
// No network, real credentials or live database. One in-memory PostgreSQL session
// per test. Sequenced operations model a changed row, not parallel connections.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import test from 'node:test';
import deleteAccount from '../../netlify/functions/delete-account.mjs';

const root = new URL('../../', import.meta.url);
const requireFixture = createRequire(new URL('db-scratch/package.json', root));
const {PGlite} = requireFixture('@electric-sql/pglite');
const sql = path => readFileSync(new URL(path, root), 'utf8');
const member = '10000000-0000-4000-8000-000000000001';
const control = '10000000-0000-4000-8000-000000000002';
const unconfirmed = '10000000-0000-4000-8000-000000000003';

test('preview handler deletes only the designated unpaid fixture and rejects reuse',async t=>{
  const db = new PGlite();
  t.after(()=>db.close());
  await install(db,true);
  for (const id of [member,control]) {
    await db.query("insert into auth.users values($1,$2,now())",[id,id+'@example.invalid']);
    await db.query("insert into public.fitness_profiles values($1,'{}')",[id]);
    await db.query("insert into public.training_center_entries values($1,'meal','sample','{}')",[id]);
  }
  const env = {SUPABASE_SERVICE_ROLE_KEY:'fake', CONTEXT:'deploy-preview', BM_PREVIEW_TEST_USER_ID:member};
  for(const [key,value] of Object.entries(env)){
    const old=process.env[key];
    process.env[key]=value;
    t.after(()=>{if(old===undefined)delete process.env[key];else process.env[key]=old});
  }
  const paths=[];
  // Local transport substitutes for GoTrue and PostgREST, not the SQL or handler.
  t.mock.method(globalThis,'fetch',async (url,options)=>{
    const path=new URL(url).pathname;
    paths.push(path);
    if(path==='/auth/v1/user'){
      const {rows}=await db.query('select id from auth.users where id=$1',[member]);
      return rows.length ? Response.json(rows[0]) : Response.json({}, {status:401});
    }
    if(path==='/rest/v1/rpc/bm_deletion_snapshot'){
      const {uid}=JSON.parse(options.body);
      return Response.json((await db.query('select * from public.bm_deletion_snapshot($1)',[uid])).rows);
    }
    if(path==='/auth/v1/admin/users/'+member && options.method==='DELETE'){
      await db.query('delete from auth.users where id=$1',[member]);
      return Response.json({});
    }
    throw Error('Unexpected external request');
  });
  const origin='https://deploy-preview-2--rad-cat-6cbea2.netlify.app';
  const call=()=>deleteAccount(new Request(origin+'/api/delete-account',{method:'POST',
    headers:{origin,authorization:'Bearer fixture','x-confirm-user':member},body:JSON.stringify({user_id:control})}));
  assert.equal((await call()).status,200);
  assert.equal((await call()).status,401);
  assert.deepEqual(paths,['/auth/v1/user','/rest/v1/rpc/bm_deletion_snapshot','/auth/v1/admin/users/'+member,'/auth/v1/user']);
  for (const [table,col] of [['auth.users','id'],['public.fitness_profiles','user_id'],['public.training_center_entries','user_id']]){
    assert.deepEqual((await db.query('select '+col+' as id from '+table)).rows,[{id:control}]);
  }
});

async function install(db, profiles) {
  // Supabase-managed objects and a prerequisite course helper absent from this repo.
  await db.exec(`
    create role authenticated;
    create role anon;
    create role service_role;
    create schema auth;
    create table auth.users(id uuid primary key, email text, email_confirmed_at timestamptz);
    create function auth.uid() returns uuid language sql stable as $$ select null::uuid $$;
    create function public.bodymode_can_open_course(requested_plan text)
      returns boolean language sql stable as $$ select false $$;
  `);
  // No FK here, deliberately. Only the cleanup trigger can remove the row.
  if (profiles) await db.exec('create table public.fitness_profiles(user_id uuid primary key, answers jsonb)');
  for (const name of ['20261129_community','20261129_course_access','20261202_training_center',
                       '20261223_paypal','20261226_deletion_guard']) {
    await db.exec(sql('supabase/migrations/' + name + '.sql'));
  }
  await db.exec(sql('ai-coach.sql'));
}

for (const profiles of [false, true]) {
  test('transactional account cleanup ' + (profiles ? 'with a profile table' : 'without a profile table'), async t => {
    const db = new PGlite();
    t.after(() => db.close());
    const query = async (text,args=[]) => (await db.query(text,args)).rows;
    async function asRole(role,text,args) {
      await db.exec('set role ' + role);
      try { return await query(text,args); }
      finally { await db.exec('reset role'); }
    }
    const remove = id => query('delete from auth.users where id=$1',[id]);
    const snapshot = role => asRole(role,'select * from public.bm_deletion_snapshot($1)',[member]);
    const sync = async revision => (await asRole('service_role',
      "select public.bm_sync_paypal($1,'I-FIXTURE',$2,'CANCELLED',null,false) as ok",
      [member,revision]))[0].ok;

    await install(db,profiles);
    const expected = {
      training_center_entries:6, community_posts:1, community_comments:1, ai_coach_messages:1,
      course_entitlements:1, bm_paypal:1, ...(profiles ? {fitness_profiles:1} : {})
    };
    async function verify(id,email,remaining,grant) {
      for (const [table,n] of Object.entries(expected)) {
        const [row] = await query('select count(*)::int n from public.'+table+' where user_id=$1',[id]);
        assert.equal(row.n,remaining ? n : 0,table);
      }
      assert.equal((await query('select id from auth.users where id=$1',[id])).length,Number(remaining));
      assert.equal((await query('select email from private.course_free_access where email=$1',[email])).length,Number(grant));
    }
    async function refused() {
      await assert.rejects(remove(member),{code:'23514'});
      await verify(member,'test@example.invalid',true,true);
      await verify(control,'control@example.invalid',true,true);
    }
    for(const [id,email] of [[member,'Test'],[control,'Control'],[unconfirmed,'Unconfirmed']]) {
      await query('insert into auth.users values($1,$2,$3)',[id,email+'@example.invalid',id===unconfirmed ? null : '2026-01-01']);
      await query('insert into private.course_free_access(email) values ($1)',[email.toLowerCase()+'@example.invalid']);
      if(profiles) await query("insert into public.fitness_profiles values ($1,'{}')",[id]);
      await query("insert into public.community_posts(user_id,body) values ($1,'sample')",[id]);
      await query(`insert into public.community_comments(post_id,user_id,body)
                   select id,user_id,'sample' from public.community_posts where user_id=$1`,[id]);
      await query(`insert into public.training_center_entries(user_id,kind,entry_key,payload)
                   select $1,kind,'2026-01-01','{}' from unnest(array['meal','targets','measurement','recovery','grocery','skill']) as kind`,[id]);
      await query("insert into public.ai_coach_messages(user_id,role,content) values ($1,'user','sample')",[id]);
      await query("insert into public.course_entitlements(user_id,plan,status,provider) values ($1,'beginner','expired','fixture')",[id]);
    }
    await query(`insert into public.bm_paypal(user_id,plan,plan_id,subscription_id,attempt,state)
                 values ($1,'beginner','P-CONTROL','I-CONTROL',gen_random_uuid(),'ACTIVE')`,[control]);

    for (const role of ['anon','authenticated']) await assert.rejects(snapshot(role),{code:'42501'});
    assert.deepEqual(await snapshot('service_role'),[]);
    await db.exec('alter table auth.users disable trigger bm_clear_member_data');
    await assert.rejects(snapshot('service_role'),/Member cleanup trigger missing/);
    await db.exec('alter table auth.users enable trigger bm_clear_member_data');
    await query("update public.course_entitlements set provider='paypal',status='active' where user_id=$1",[member]);
    await assert.rejects(snapshot('service_role'),/Unmatched PayPal entitlement/);
    await query("update public.course_entitlements set provider='fixture',status='expired' where user_id=$1",[member]);
    // Checkout begins after the server's initial read. It must stop deletion.
    await query("insert into public.bm_paypal(user_id,plan,plan_id,attempt) values ($1,'beginner','P-FIXTURE',gen_random_uuid())",[member]);
    await refused();
    await query("update public.bm_paypal set state='ACTIVE',subscription_id='I-FIXTURE' where user_id=$1",[member]);
    await refused();
    const [row] = await snapshot('service_role');
    assert.equal(row.subscription_id,'I-FIXTURE');
    assert.equal(row.plan_id,'P-FIXTURE');
    assert.equal(Number(row.revision),0);
    await db.exec('alter table public.bm_paypal disable trigger bm_guard_billing_delete');
    await assert.rejects(snapshot('service_role'),/Billing deletion guard missing/);
    await db.exec('alter table public.bm_paypal enable trigger bm_guard_billing_delete');
    assert.equal(await sync(99),false);
    await refused();
    assert.equal(await sync(0),true);
    assert.equal(Number((await snapshot('service_role'))[0].revision),1);
    await remove(member);
    await verify(member,'test@example.invalid',false,false);
    // An unverified user must not be able to remove someone else's email grant.
    await remove(unconfirmed);
    await verify(unconfirmed,'unconfirmed@example.invalid',false,true);
    await verify(control,'control@example.invalid',true,true);
  });
}
