import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../netlify/functions/delete-account.mjs';
const origin='https://deploy-preview-2--rad-cat-6cbea2.netlify.app';
const row={subscription_id:'I-TEST',plan_id:'P-TEST'};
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
 ['confirmed cancellation',[ok,[row],token,active,204,cancelled,ok],200],
 ['already cancelled',[ok,[row],token,cancelled,ok],200],
 ['admin failure',[ok,[],500],502],
 ['unpaid member',[ok,[],ok],200]
]) test(name,async t=>{
 t.mock.method(console,'error',()=>{});
 Object.assign(process.env,{SUPABASE_SERVICE_ROLE_KEY:'fake',PAYPAL_LIVE_CLIENT_ID:'fake',PAYPAL_LIVE_CLIENT_SECRET:'fake'});
 const calls=[];
 t.mock.method(globalThis,'fetch',async(url,options)=>{
   calls.push([new URL(url).pathname,options.method]);
   const value=sequence.shift();
   return typeof value==='number'?new Response(null,{status:value}):Response.json(value);
 });
 const result=await handler(new Request(origin+'/api/delete-account',{method:'POST',headers:{origin,authorization:'Bearer fake','x-confirm-user':'fixture',...headers},body:'{"user_id":"other"}'}));
 assert.equal(result.status,status);
 assert.equal(sequence.length,0);
 assert.deepEqual(calls.filter(([,m])=>m==='DELETE'),status===200||name==='admin failure'?[['/auth/v1/admin/users/fixture','DELETE']]:[]);
 assert.equal((await result.json()).success,status===200?true:undefined);
});

import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../netlify/lib/iphone-client.txt',import.meta.url),'utf8');
const client=source.slice(source.indexOf('async function deleteAccount('),source.indexOf('function accountPage()'));
for (const scenario of ['dismiss','changed session','server error','success']) test('iPhone '+scenario,async()=>{
 const events=[];
 const user={id:'fixture',email:'fixture@example.invalid'};
 const context={
   member:user,window:{confirm:()=>scenario!=='dismiss',alert:()=>events.push('alert')},
   run:(_,fn)=>fn(),ok:r=>r.data,
   authClient:{auth:{getSession:async()=>({data:{session:{user:scenario==='changed session'?{id:'other'}:user,access_token:'fake'}}}),signOut:async()=>events.push('logout')}},
   fetch:async(path,opts)=>{
     assert.equal(path,'/api/delete-account');
     assert.equal(opts.headers['X-Confirm-User'],user.id);
     events.push('request');
     return Response.json({success:scenario==='success'},{status:scenario==='success'?200:503});
   },
   localStorage:{removeItem:key=>events.push(key)},sessionStorage:{removeItem:key=>events.push(key)},
   location:{replace:url=>events.push(url)}
 };
 const promise=runInNewContext(client+';deleteAccount({})',context);
 if(scenario==='changed session'||scenario==='server error') await assert.rejects(promise,/sign in again|deletion failed/i);
 else await promise;
 assert.deepEqual(events,scenario==='success'?['request','bodymode-connected-fixture','bodymode.spotify.session','logout','alert','/iphone.html#login']:scenario==='server error'?['request']:[]);
});
