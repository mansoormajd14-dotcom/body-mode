import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import vm from 'node:vm';

// Run against the deployed shape of the portal. On a clean checkout generate it first.
const root = new URL('../public-site/', import.meta.url);
if (!existsSync(new URL('iphone-connect.js', root))) await import('../build-site.mjs');
const read = file => readFileSync(new URL(file, root), 'utf8');
const html = read('iphone.html');
const client = read('iphone-connect.js');
const academy = read(html.match(/src="\/([^"]*academy\.js)"/)[1]);
const origin = 'https://bodymode.net';
const tiers = ['beginner', 'pro', 'premium'];

test('native entry preserves OAuth query and fragment while leaving web visitors alone', () => {
  const gate = read('index.html').match(/<script>([\s\S]*?)<\/script>/)[1];
  for (const userAgent of ['Safari', 'Mobile BodyModeIOS/1.0']) {
    const redirects = [];
    const location = {search:'?code=fixture', hash:'#account', replace:url=>redirects.push(url)};
    vm.runInNewContext(gate, {navigator:{userAgent}, location});
    assert.deepEqual(redirects, userAgent==='Safari' ? [] : ['/iphone.html?code=fixture#account']);
  }
});

test('iPhone loads published integrations and excludes community writes and payment routes', () => {
  const scripts = [...html.matchAll(/<script[^>]+src="\/([^"]+)"/g)].map(match=>match[1]);
  for (const file of ['demos.js','nutrition.js','spotify-account.js','iphone-connect.js','social-auth.js']) {
    assert.ok(scripts.includes(file), file);
    assert.ok(read(file).length > 0, file);
  }
  assert.ok(!scripts.includes('connect.js'));
  assert.doesNotMatch(html+client+academy, /community_posts|community_comments|\/api\/paypal|paypal\.com|billing\.html|Continue to PayPal/i);
  assert.match(client, /functions\.invoke\(['"]ai-coach['"]/);
});

function portal({signedIn=true, rank=-1, fail=false, href=origin+'/iphone.html'}={}) {
  const location = new URL(href);
  const main = {querySelector:()=>null, querySelectorAll:()=>[]};
  const user = {id:'fixture',email:'fixture@example.invalid'};
  const calls = [], notices = [], keys = [], note = {};
  const rows = [{kind:'meal',entry_key:'2026-12-21:fixture',payload:{name:'Test meal',protein:'21'}}];
  const supabaseClient = {
    auth:{
      getSession:async()=>({data:{session:signedIn?{user}:null}}),
      getUser:async()=>({data:{user}}),
      onAuthStateChange(handler){this.callback=handler},
    },
    async rpc(name,{requested_plan}) {
      calls.push([name,requested_plan]);
      return {data:tiers.indexOf(requested_plan)<=rank, error:fail?new Error('offline'):null};
    },
    from(table) {
      return {select(){return this}, eq(field,id){calls.push([table,field,id]);return this},
        maybeSingle:async()=>({data:null}),order(){return this},limit:async()=>({data:rows})};
    }
  };
  const join = (...parts)=>parts.join(' ');
  const ctx = vm.createContext({
    URL,URLSearchParams,location,main,supabaseClient,
    history:{replaceState(_,__,path){location.href=new URL(path,location.href).href}},
    localStorage:{getItem(key){keys.push(key);return null}},sessionStorage:{getItem:()=>null},
    document:{getElementById:()=>note},defaults:{},metrics:{protein:0},todayIndex:()=>0,
    lead:join,form:join,input:join,btn:join,panel:join,row:join,tools:join,esc:String,art:()=>'',
    toast:text=>notices.push(text),route:()=>calls.push(['route'])
  });
  const run = code=>vm.runInContext(code,ctx);
  run('window=globalThis');
  run(read('social-auth.js'));
  run(academy);
  run(client);
  const render = name=>{
    ctx.page=html.match(/const routes=\[([^\]]+)\]/)[1].replaceAll("'",'').split(',').indexOf(name);
    assert.notEqual(ctx.page,-1);
    main.innerHTML='';
    return run('connectedView()') ? main.innerHTML : null;
  };
  return {run,render,calls,keys,location,notices,note};
}

test('signed-out bootstrap shows account creation and login without accessing member data', async()=>{
  const app=portal({signedIn:false});
  await app.run('boot()');
  assert.equal(app.location.hash,'#home');
  assert.deepEqual(app.calls,[['route']]);
  assert.deepEqual(app.keys,['bodymode-connected-guest']);
  assert.match(app.render('signup'),/Create account/);
  assert.match(app.render('workout'),/Sign in/);
});

test('OAuth callback returns to the dashboard and strips the authorization code',async()=>{
  const app=portal({href:origin+'/iphone.html?code=fixture'});
  await app.run('boot()');
  assert.equal(app.location.href,origin+'/iphone.html#dashboard');
  assert.match(app.render('account'),/Delete my account/);
  assert.deepEqual(app.keys,['bodymode-connected-fixture']);
  assert.ok(app.calls.some(c=>c.join('/')==='fitness_profiles/user_id/fixture'));
});

for(const rank of [-1,0,1,2]) test('member views and training data for '+(tiers[rank]||'unpaid'),async()=>{
  const app=portal({rank});
  await app.run('boot()');
  assert.deepEqual(app.calls.slice(0,3),tiers.map(t=>['bm_paid_access',t]));
  const membership=app.render('billing');
  assert.equal((membership.match(/Live course access/g)||[]).length,rank+1);
  assert.doesNotMatch(membership,/paypal|checkout\(|subscribe|₪/i);
  assert.equal((app.render('courses').match(/Start course/g)||[]).length,rank+1);
  assert.equal(app.render('workout')===null,rank>=0);
  assert.equal(app.render('recovery')===null,rank>=2);
  assert.equal(app.calls.some(c=>c.join('/')==='training_center_entries/user_id/fixture'),rank>=0);
  if(rank>=0)assert.equal(app.run('db.meals[0].protein'),21);
});

test('course access fails closed on entitlement errors, while account settings remain available',async()=>{
  const app=portal({rank:2,fail:true});
  await app.run('boot()');
  assert.match(app.render('nutrition'),/Course access required/);
  assert.match(app.render('skills'),/Course access required/);
  assert.match(app.render('account'),/Delete my account/);
  assert.ok(app.notices.some(text=>text.includes('could not be checked')));
  assert.ok(!app.calls.some(c=>c[0]==='training_center_entries'));
});
