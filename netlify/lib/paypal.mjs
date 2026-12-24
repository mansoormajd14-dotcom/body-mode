import {createHash} from 'node:crypto';
export const prices={beginner:29,pro:49,premium:79};
export const root='https://api-m.paypal.com';
export function requireOk(ok,message,status=400){if(!ok)throw Object.assign(new Error(message),{status})}
export function requestId(value){return createHash('sha256').update(value).digest('hex').slice(0,36)}
export async function paypal(env,send=fetch){
 const id=env.PAYPAL_LIVE_CLIENT_ID, secret=env.PAYPAL_LIVE_CLIENT_SECRET;
 requireOk(id&&secret,'Merchant configuration missing',503);
 const r=await send(root+'/v1/oauth2/token',{method:'POST',headers:{Authorization:'Basic '+Buffer.from(id+':'+secret).toString('base64'),'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=client_credentials',signal:AbortSignal.timeout(9000)});
 requireOk(r.ok,'Merchant authentication failed',502);
 const {access_token}=await r.json();
 return async(path,data,key)=>{
  const res=await send(root+path,{method:data?'POST':'GET',headers:{Authorization:'Bearer '+access_token,'Content-Type':'application/json',Prefer:'return=representation',...(key?{'PayPal-Request-Id':requestId(key)}:{})},body:data?JSON.stringify(data):undefined,signal:AbortSignal.timeout(10000)});
  requireOk(res.ok,'PayPal request failed ('+res.status+')',502);
  return res.status===204?{}:res.json()
 }
}
export function checkPlan(plan,tier){
 const cycle=plan.billing_cycles?.[0],amount=cycle?.pricing_scheme?.fixed_price;
 requireOk(Object.hasOwn(prices,tier)&&plan.status==='ACTIVE'&&plan.billing_cycles.length===1&&cycle.tenure_type==='REGULAR'&&cycle.frequency?.interval_unit==='MONTH'&&cycle.frequency.interval_count===1&&cycle.total_cycles===0&&amount?.currency_code==='ILS'&&Number(amount.value)===prices[tier]&&!Number(plan.payment_preferences?.setup_fee?.value)&&!Number(plan.taxes?.percentage),'Unexpected PayPal plan',409)
}
export function entitlement(sub,record,now=Date.now()){
 requireOk(sub.id===record.subscription_id&&sub.custom_id===record.user_id&&sub.plan_id===record.plan_id&&Object.hasOwn(prices,record.plan),'Subscription mismatch',403);
 const info=sub.billing_info,paid=info?.last_payment,amount=paid?.amount;
 const end=Date.parse(info?.next_billing_time),start=Date.parse(paid?.time);
 const valid=amount?.currency_code==='ILS'&&Number(amount.value)===prices[record.plan]&&start<=now&&end>now&&end-start<=32*86400000&&!(info?.failed_payments_count>0);
 const active=sub.status==='ACTIVE'&&valid&&!record.blocked;
 return {active,status:sub.status,plan:record.plan,until:active?new Date(end).toISOString():null}
}
