import {freeAccess} from '../lib/access-mode.mjs';
import {randomUUID} from 'node:crypto';
import {paypal,prices,requireOk,entitlement,checkPlan} from '../lib/paypal.mjs';
const site='https://bodymode.net',base='/v1/billing/subscriptions',project='https://fwqrmzzxfucamfiznqvp.supabase.co';
const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
export const config={path:'/api/paypal/:action'};
export default function handler(req){return handleBilling(req,freeAccess)}
export async function handleBilling(req,free){
 try{
 const env=process.env,secret=env.SUPABASE_SERVICE_ROLE_KEY,action=new URL(req.url).pathname.split('/').pop();
 requireOk(req.method==='POST'&&['verify','checkout','cancel','webhook'].includes(action),'Invalid action',400);
 requireOk(secret&&env.PAYPAL_WEBHOOK_ID&&env.PAYPAL_LIVE_ENABLED==='true','Live billing is not enabled',503);
 if(free && action==='checkout')return reply({error:'All courses are free. New subscriptions are disabled.'},409);
 const raw=await req.text();requireOk(raw.length<100000,'Invalid body');
 let body;
 try {body=JSON.parse(raw)} catch {requireOk(false,'Invalid JSON',400)}
 requireOk(body && typeof body==='object' && !Array.isArray(body),'Invalid request',400);
 async function db(path,method='GET',value){
  const r=await fetch(project+'/rest/v1/'+path,{method,headers:{apikey:secret,Authorization:'Bearer '+secret,'Content-Type':'application/json',Prefer:'return=representation'},body:value?JSON.stringify(value):undefined});
  requireOk(r.ok,'Membership sync failed. Check status before retrying.',r.status===409?409:502);return r.json()
 }
 let row,uid,call,block=false;
 if(action==='webhook'){
  call=await paypal(env);
  const h=k=>req.headers.get('paypal-'+k);
  const cert=h('cert-url');
  requireOk(cert&&new URL(cert).origin==='https://api.paypal.com'||cert&&new URL(cert).origin==='https://api-m.paypal.com','Invalid certificate',403);
  const result=await call('/v1/notifications/verify-webhook-signature',{auth_algo:h('auth-algo'),cert_url:cert,transmission_id:h('transmission-id'),transmission_sig:h('transmission-sig'),transmission_time:h('transmission-time'),webhook_id:env.PAYPAL_WEBHOOK_ID,webhook_event:body});
  requireOk(result.verification_status==='SUCCESS','Invalid notification',403);
  const sub=body.resource?.billing_agreement_id||body.resource?.id;
  requireOk(/^I-[A-Z0-9]+$/.test(sub),'Unknown subscription',400);
  [row]=await db('bm_paypal?subscription_id=eq.'+sub);
  requireOk(row,'Missing subscription',503);uid=row.user_id;
  block=['PAYMENT.SALE.REFUNDED','PAYMENT.SALE.REVERSED'].includes(body.event_type);
 }else{
  requireOk(req.headers.get('origin')===site,'Invalid origin',403);
  const auth=req.headers.get('authorization');requireOk(/^Bearer \S+$/.test(auth||''),'Sign in first',401);
  const user=await fetch(project+'/auth/v1/user',{headers:{apikey:secret,Authorization:auth}});
  requireOk(user.ok,'Sign in again',401);uid=(await user.json()).id;
  [row]=await db('bm_paypal?user_id=eq.'+uid);
  if(action==='verify'&&!row?.subscription_id)return reply({status:'NONE',active:false});
  if(action==='checkout'){
   requireOk(Object.hasOwn(prices,body.plan),'Unknown plan');
   const existing=await fetch(project+'/rest/v1/rpc/bodymode_non_paypal_access',{method:'POST',headers:{apikey:secret,Authorization:auth,'Content-Type':'application/json'},body:JSON.stringify({requested_plan:body.plan})});
   requireOk(existing.ok,'Could not confirm existing course access.',503);
   requireOk(await existing.json()===false,'This plan is already included in your account.',409);
  }
  call=await paypal(env)
 }
 const path='bm_paypal?user_id=eq.'+uid;
 if(row?.subscription_id){
  const url=base+'/'+encodeURIComponent(row.subscription_id);
  let state=entitlement(await call(url),{...row,blocked:block||row.blocked});
  if(action==='cancel'){
   requireOk(['ACTIVE','SUSPENDED'].includes(state.status),'Cannot cancel this plan',409);
   await call(url+'/cancel',{reason:'Cancelled by member'},'cancel-'+row.subscription_id);
   state=entitlement(await call(url),row)
  }
  const updated=await db('rpc/bm_sync_paypal','POST',{uid,sid:row.subscription_id,rev:row.revision,st:state.status,paid_until:state.until,block_sale:block});
  requireOk(updated,'Status changed. Check again.',action==='webhook'?503:409);
  if(action!=='checkout')return reply(state);
  if(!['EXPIRED','CANCELLED'].includes(state.status)){
   requireOk(body.plan===row.plan,'Manage the existing subscription first.',409);
   return reply({...state,approval:state.status==='APPROVAL_PENDING'?row.approval:undefined})
  }
  row.revision++
 }
 requireOk(action==='checkout','No subscription',409);
 const plan=body.plan,plan_id=env['PAYPAL_PLAN_'+plan.toUpperCase()];
 requireOk(/^P-[A-Z0-9]+$/.test(plan_id),'Missing plan configuration',503);
 checkPlan(await call('/v1/billing/plans/'+plan_id),plan);
 if(!row||row.subscription_id){
  const record={user_id:uid,plan,plan_id,attempt:randomUUID(),subscription_id:null,approval:null,blocked:false,state:'CREATING',revision:row?row.revision+1:0};
  [row]=await db(row?path+'&revision=eq.'+row.revision:'bm_paypal',row?'PATCH':'POST',record)
 }
 requireOk(row?.plan===plan&&row.plan_id===plan_id,'Another checkout is in progress',409);
 const sub=await call(base,{plan_id,custom_id:uid,application_context:{brand_name:'Body Mode',shipping_preference:'NO_SHIPPING',user_action:'SUBSCRIBE_NOW',return_url:site+'/?paypal=return#billing',cancel_url:site+'/?paypal=cancel#billing'}},row.attempt);
 const approval=sub.links?.find(l=>l.rel==='approve')?.href;
 requireOk(/^I-[A-Z0-9]+$/.test(sub.id)&&approval&&new URL(approval).origin==='https://www.paypal.com','Invalid checkout response',502);
 const saved=await db(path+'&attempt=eq.'+row.attempt+'&subscription_id=is.null','PATCH',{subscription_id:sub.id,approval,state:'APPROVAL_PENDING'});
 requireOk(saved.length===1,'Check subscription status before retrying',409);
 return reply({approval,plan,active:false,status:'APPROVAL_PENDING'})
 }catch(e){return reply({error:e.status?e.message:'Payment status unavailable. Check again before retrying.'},e.status||502)}
}
