import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import handler from '../netlify/functions/paypal.mjs';
import {freeAccess} from '../netlify/lib/access-mode.mjs';
const read=f=>readFileSync(new URL('../public-site/'+f,import.meta.url),'utf8');
test('public checkout stops before PayPal',async t=>{
 if(!freeAccess)return t.skip();
 Object.assign(process.env,{PAYPAL_LIVE_ENABLED:'true',PAYPAL_WEBHOOK_ID:'fixture',SUPABASE_SERVICE_ROLE_KEY:'fixture'});
 t.mock.method(globalThis,'fetch',()=>{throw Error('external request')});
 assert.equal((await handler(new Request('https://bodymode.net/api/paypal/checkout',{method:'POST'}))).status,409);
});
for(const client of ['connect.js','iphone-connect.js'])test(client+' free access and course library',async t=>{
 if(!freeAccess)return t.skip();
 const ctx=vm.createContext({document:{addEventListener(){}},setInterval(){},location:{},supabaseClient:{from:()=>({select(){return this},eq(){return this},maybeSingle:async()=>({data:null})})},localStorage:{getItem(){return null}},todayIndex:()=>0,db:{},key:"",p:{},state:{},current:"",until:0,x:0,d:0,defaults:{},main:{querySelectorAll:()=>[]},panel:(a,b)=>a+b,lead:()=>'',tools:()=>'',esc:String});
 const run=s=>vm.runInContext(s,ctx);run('window=globalThis');run(read('academy.js'));run(read(client));
 run('academy()');const html=ctx.main.innerHTML;
 assert.equal(html.match(/Start course/g).length,3);
 assert.match(html,/30 total lessons/);
 assert.doesNotMatch(html,/₪|per month/);
 run('pullEntries=async()=>{}');await run('restoreMember({id:"fixture"})');
 assert.equal(run('access.premium&&access.pro&&access.beginner'),true);
 assert.doesNotMatch(run('paymentPage()'),/checkout|₪|Continue to PayPal/);
});

