import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../netlify/functions/delete-account.mjs';
const origin='https://bodymode.net';
const preview='https://deploy-preview-2--rad-cat-6cbea2.netlify.app';
const row={subscription_id:'I-TEST',plan_id:'P-TEST',revision:3};
const active={id:'I-TEST',plan_id:'P-TEST',custom_id:'fixture',status:'ACTIVE'};
const cancelled={...active,status:'CANCELLED'};
const token={access_token:'fake'};
const ok={id:'fixture'};
for(const [name,sequence,status,headers={}] of [
 ['wrong origin',[],403,{origin:'https://invalid.example'}],
 ['no session',[],401,{authorization:''}],
 ['changed account',[ok],401,{'x-confirm-user':'other'}],
 ['billing unavailable',[ok,503],502],
 ['checkout in progress',[ok,[{subscription_id:null}]],409],
 ['wrong owner',[ok,[row],token,{...active,custom_id:'other'}],502],
 ['wrong plan',[ok,[row],token,{...active,plan_id:'other'}],502],
 ['unconfirmed cancellation',[ok,[row],token,active,204,active],502],
 ['approval pending',[ok,[row],token,{...active,status:'APPROVAL_PENDING'}],409],
 ['revision changed',[ok,[row],token,cancelled,false],409],
 ['confirmed cancellation',[ok,[row],token,active,204,cancelled,true,ok],200],
 ['already cancelled',[ok,[row],token,cancelled,true,ok],200],
 ['admin failure',[ok,[],500],502],
 ['unpaid member',[ok,[],ok],200]
]) test(name,async t=>{
 t.mock.method(console,'error',()=>{});
 Object.assign(process.env,{CONTEXT:'production',SUPABASE_SERVICE_ROLE_KEY:'fake',PAYPAL_LIVE_ENABLED:'true',PAYPAL_LIVE_CLIENT_ID:'fake',PAYPAL_LIVE_CLIENT_SECRET:'fake'});
 const calls=[];
 t.mock.method(globalThis,'fetch',async(url,options)=>{
   calls.push([new URL(url).pathname,options.method,options.body]);
   const value=sequence.shift();
   return typeof value==='number'?new Response(null,{status:value}):Response.json(value);
 });
 const result=await handler(new Request(origin+'/api/delete-account',{method:'POST',headers:{origin,authorization:'Bearer fake','x-confirm-user':'fixture',...headers},body:'{"user_id":"other"}'}));
 assert.equal(result.status,status);
 assert.equal(sequence.length,0);
 assert.deepEqual(calls.filter(([,m])=>m==='DELETE').map(c=>c.slice(0,2)),status===200||name==='admin failure'?[['/auth/v1/admin/users/fixture','DELETE']]:[]);
 if(calls.length>1){
   assert.equal(calls[1][0],'/rest/v1/rpc/bm_deletion_snapshot');
   assert.deepEqual(JSON.parse(calls[1][2]),{uid:'fixture'});
 }
 const sync=calls.find(([path])=>path.endsWith('/bm_sync_paypal'));
 if(sync)assert.deepEqual(JSON.parse(sync[2]),{uid:'fixture',sid:'I-TEST',rev:3,st:'CANCELLED',paid_until:null,block_sale:false});
 assert.equal((await result.json()).success,status===200?true:undefined);
});

for (const [name,allowed,billing,status] of [
 ['non-designated account','other',[],403],
 ['linked billing','fixture',[row],409],
 ['unpaid test identity','fixture',[],200]
]) test('isolated preview rejects payments: '+name,async t=>{
 Object.assign(process.env,{CONTEXT:'deploy-preview',BM_PREVIEW_TEST_USER_ID:allowed,SUPABASE_SERVICE_ROLE_KEY:'fake',PAYPAL_LIVE_ENABLED:'true'});
 const paths=[];
 t.mock.method(globalThis,'fetch',async url=>{
   const path=new URL(url).pathname;
   paths.push(path);
   return Response.json(path.endsWith('bm_deletion_snapshot')?billing:ok);
 });
 const result=await handler(new Request(preview+'/api/delete-account',{method:'POST',headers:{origin:preview,authorization:'Bearer fake','x-confirm-user':'fixture'}}));
 assert.equal(result.status,status);
 assert.deepEqual(paths,['/auth/v1/user','/rest/v1/rpc/bm_deletion_snapshot','/auth/v1/admin/users/fixture'].slice(0,status===403?1:status===409?2:3));
});

import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../netlify/lib/iphone-client.txt',import.meta.url),'utf8');
const client=source.slice(source.indexOf('async function deleteAccount('),source.indexOf('function accountPage()'));
for (const scenario of ['dismiss','changed session','server error','success','storage unavailable']) test('iPhone '+scenario,async()=>{
 const events=[];
 const user={id:'fixture',email:'fixture@example.invalid'};
 const context={
   member:user,confirmInApp:async()=>scenario!=='dismiss',
   run:(_,fn)=>fn(),ok:r=>r.data,
   authClient:{auth:{getSession:async()=>({data:{session:{user:scenario==='changed session'?{id:'other'}:user,access_token:'fake'}}}),signOut:async()=>events.push('logout')}},
   fetch:async(path,opts)=>{
     assert.equal(path,'/api/delete-account');
     assert.equal(opts.headers['X-Confirm-User'],user.id);
     events.push('request');
     return Response.json({success:scenario!=='server error'},{status:scenario==='server error'?503:200});
   },
   localStorage:{removeItem:key=>{events.push(key);if(scenario==='storage unavailable')throw Error('storage disabled')}},
   sessionStorage:{removeItem:key=>events.push(key),setItem:(key,value)=>events.push(key+'='+value)},
   location:{replace:url=>events.push(url)}
 };
 const promise=runInNewContext(client+';deleteAccount({})',context);
 if(scenario==='changed session'||scenario==='server error') await assert.rejects(promise,/sign in again|deletion failed/i);
 else await promise;
 const complete=['request','bodymode-connected-fixture','bodymode.spotify.session','bodymode.spotify.oauth','bm.spotify.callback','bm.music.return','bm-deletion-complete='+(scenario==='success'?'1':'storage'),'logout','/iphone.html#login'];
 assert.deepEqual(events,['success','storage unavailable'].includes(scenario)?complete:scenario==='server error'?['request']:[]);
});

for(const response of ['cancel','accept','dismiss']) test('in-app dialog '+response,async()=>{
 const buttons=[{},{}];
 let removed=false;
 const dialog={style:{},setAttribute(){},querySelector:()=>({}),querySelectorAll:()=>buttons,
   remove(){removed=true},close(value){this.returnValue=value;this.onclose()},
   showModal(){if(response==='dismiss')this.close();else buttons[Number(response==='accept')].onclick()}};
 const helper=source.slice(source.indexOf('function confirmInApp'),source.indexOf('async function ask(q)'));
 const answer=await runInNewContext(helper+";confirmInApp('title','message','action')",{document:{createElement:()=>dialog,body:{append(){}}}});
 assert.equal(answer,response==='accept');
 assert.equal(removed,true);
});
for(const choice of ['cancel','changed user','allow']) test('AI sharing '+choice,async()=>{
 const code=source.slice(source.indexOf('async function ask(q)'),source.indexOf('async function refreshFeed()'));
 let sent=0;
 const member={id:'fixture'};
 const ctx={member,window:{},coachPending(){},confirmInApp:async()=>{if(choice==='changed user')member.id='other';return choice!=='cancel'},
   db:{chat:Array(5).fill({q:'question',answer:'answer'})},plan:()=>[],todayIndex:()=>0,
   authClient:{functions:{invoke:async(name,{body})=>{sent=body.history.length;return {data:{reply:'ok'}}}}},save(){},page:0};
 await runInNewContext(code+";ask('hello')",ctx);
 assert.equal(sent,choice==='allow'?6:0);
 assert.equal(ctx.window.coaching,false);
});
