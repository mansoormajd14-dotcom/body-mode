import test from 'node:test';
import assert from 'node:assert/strict';
import {entitlement,checkPlan,prices} from '../netlify/lib/paypal.mjs';
import handler,{handleBilling} from '../netlify/functions/paypal.mjs';
const now=Date.now();
for(const [plan,price] of Object.entries(prices)){
 const row={plan,subscription_id:'I-ABC',user_id:'U',plan_id:'P-1'};
 const sub={id:'I-ABC',custom_id:'U',plan_id:'P-1',status:'ACTIVE',billing_info:{last_payment:{amount:{value:price+'.00',currency_code:'ILS'},time:new Date(now-1000).toISOString()},next_billing_time:new Date(now+86400000).toISOString()}};
 test(plan+' verifies amount, identity, paid term and loss of access',()=>{
  assert.equal(entitlement(sub,row,now).active,true);
  assert.equal(entitlement(sub,row,now+86400000).active,false);
  for(const status of ['SUSPENDED','CANCELLED','EXPIRED','APPROVAL_PENDING'])assert.equal(entitlement({...sub,status},row).active,false);
  assert.equal(entitlement(sub,{...row,blocked:true}).active,false);
  for(const key of ['plan_id','custom_id','id'])assert.throws(()=>entitlement({...sub,[key]:'wrong'},row));
  for(const amount of [{value:1,currency_code:'ILS'},{value:price,currency_code:'USD'}])assert.equal(entitlement({...sub,billing_info:{...sub.billing_info,last_payment:{...sub.billing_info.last_payment,amount}}},row).active,false);
  assert.equal(entitlement({...sub,billing_info:{}},row).active,false);
  assert.equal(entitlement({...sub,billing_info:{...sub.billing_info,failed_payments_count:1}},row).active,false);
  assert.throws(()=>checkPlan({status:'ACTIVE',billing_cycles:[]},plan))
 })
}
test('deployment is closed before configuration',async()=>{
 delete process.env.PAYPAL_LIVE_ENABLED;
 assert.equal((await handler(new Request('https://bodymode.net/api/paypal/checkout',{method:'POST'}))).status,503)
})
test('forged webhook never touches the database',async()=>{
 const old=global.fetch;
 Object.assign(process.env,{PAYPAL_LIVE_ENABLED:'true',PAYPAL_WEBHOOK_ID:'mock',SUPABASE_SERVICE_ROLE_KEY:'mock',PAYPAL_LIVE_CLIENT_ID:'mock',PAYPAL_LIVE_CLIENT_SECRET:'mock'});
 const seen=[];
 global.fetch=async url=>{seen.push(url);return Response.json(url.endsWith('/token')?{access_token:'mock'}:{verification_status:'FAILURE'})};
 try{
 const r=await handler(new Request('https://bodymode.net/api/paypal/webhook',{method:'POST',headers:{'paypal-cert-url':'https://api.paypal.com/v1/notifications/certs/mock'},body:'{}'}));
 assert.equal(r.status,403);assert.equal(seen.length,2);assert.ok(seen.every(x=>x.startsWith('https://api-m.paypal.com/')))
 }finally{global.fetch=old}
})
test('live handler binds a checkout to the authenticated buyer and revokes on cancellation',async()=>{
 const old=global.fetch;
 Object.assign(process.env,{PAYPAL_LIVE_ENABLED:'true',PAYPAL_WEBHOOK_ID:'mock',SUPABASE_SERVICE_ROLE_KEY:'mock',PAYPAL_LIVE_CLIENT_ID:'mock',PAYPAL_LIVE_CLIENT_SECRET:'mock',PAYPAL_PLAN_PRO:'P-ABC'});
 let row,granted=false,status='APPROVAL_PENDING',creates=0;
 const out=x=>Response.json(x);
 global.fetch=async(url,opts)=>{
 const u=new URL(url),p=u.pathname,b=opts.body&&opts.body!=='grant_type=client_credentials'?JSON.parse(opts.body):null;
 if(p==='/auth/v1/user')return out({id:'user1'});
 if(p==='/rest/v1/rpc/bodymode_non_paypal_access')return out(false);
 if(p==='/rest/v1/bm_paypal'){
  if(b)row={...row,...b};
  return out(row?[row]:[])
 }
 if(p==='/rest/v1/rpc/bm_sync_paypal'){assert.equal(b.uid,'user1');assert.equal(b.sid,'I-TEST');granted=!!b.paid_until;row.revision++;return out(true)}
 assert.equal(u.origin,'https://api-m.paypal.com');
 if(p.endsWith('/token'))return out({access_token:'mock'});
 if(p.endsWith('/plans/P-ABC'))return out({status:'ACTIVE',billing_cycles:[{frequency:{interval_unit:'MONTH',interval_count:1},tenure_type:'REGULAR',total_cycles:0,pricing_scheme:{fixed_price:{currency_code:'ILS',value:'49.00'}}}]});
 if(p.endsWith('/subscriptions')){
  assert.equal(b.custom_id,'user1');assert.equal(b.plan_id,'P-ABC');creates++;
  return out({id:'I-TEST',links:[{rel:'approve',href:'https://www.paypal.com/approve'}]})
 }
 if(p.endsWith('/cancel')){status='CANCELLED';return new Response(null,{status:204})}
 if(p.endsWith('/I-TEST'))return out({id:'I-TEST',custom_id:'user1',plan_id:'P-ABC',status,billing_info:{last_payment:{time:new Date(Date.now()-60000).toISOString(),amount:{value:'49.00',currency_code:'ILS'}},next_billing_time:new Date(Date.now()+86400000).toISOString()}});
 throw Error('Unexpected URL')
 };
 const act=async action=>{const r=await handleBilling(new Request('https://bodymode.net/api/paypal/'+action,{method:'POST',headers:{origin:'https://bodymode.net',authorization:'Bearer mock'},body:JSON.stringify({plan:'pro',user_id:'other',price:1})}),false);assert.equal(r.status,200);return r.json()};
 try{
  assert.equal((await act('checkout')).approval,'https://www.paypal.com/approve');
  assert.equal((await act('verify')).active,false);assert.equal(granted,false);
  status='ACTIVE';assert.equal((await act('verify')).active,true);assert.equal(granted,true);
  await act('checkout');assert.equal(creates,1);
  assert.equal((await act('cancel')).active,false);assert.equal(granted,false)
 }finally{global.fetch=old}
})
