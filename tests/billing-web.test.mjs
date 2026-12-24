import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const js=readFileSync(new URL('../connect.js',import.meta.url),'utf8');
const tiers=['beginner','pro','premium'];
for(const [rank,plan] of tiers.entries())test(plan+' web customer return, page restrictions, entries and expiry',async()=>{
 let timer,now=Date.now(),pulled=0;
 const store=new Map();
 const ctx=vm.createContext({window:{},document:{addEventListener(){}},location:{origin:'https://bodymode.net'},Date:{now:()=>now,parse:Date.parse},clearTimeout(){},setTimeout(cb){timer=cb},setInterval(){},render(){},pull(){pulled++},sessionStorage:{setItem:(k,v)=>store.set(k,v),getItem:k=>store.get(k),removeItem:k=>store.delete(k)},lead:()=>'',panel:(a,b)=>a+b,esc:String,tools:()=>'',courseBenefits:()=>'',navigator:{userAgent:'Browser'}});
 const run=s=>vm.runInContext(s,ctx);
 run(js);run('member={id:"buyer"};pullEntries=async()=>pull();refreshBilling=()=>{}');
 const html=run('paymentPage()');
 for(const price of [29,49,79])assert.ok(html.includes('₪'+price));
 assert.equal((html.match(/Continue to PayPal/g)||[]).length,3);
 ctx.payment={active:true,plan,until:new Date(now+30000).toISOString(),status:'ACTIVE'};
 assert.equal(await run('syncPayment(payment)'),true);
 assert.equal(pulled,1);
 for(const [i,t] of tiers.entries()){
 assert.equal(run('!!access["'+t+'"]'),i<=rank);
 const page=[1,3,6][i];store.set('bm.payment.next',String(page));
 assert.equal(run('checkoutDestination()'),i<=rank?page:4);
 }
 now+=30000;timer();assert.equal(run('Object.values(access).some(Boolean)'),false);
 assert.equal(run('billing.status'),'EXPIRED');
});
test('existing access does not prompt a second purchase',()=>{
 const ctx=vm.createContext({window:{},document:{addEventListener(){}},setInterval(){},sessionStorage:{getItem:()=>null},lead:()=>'',panel:(a,b)=>a+b,esc:String,tools:()=>'',courseBenefits:()=>'',navigator:{userAgent:'Browser'}});
 vm.runInContext(js,ctx);
 const html=vm.runInContext('member={id:"existing"};liveAccess={beginner:true,pro:true,premium:true};paymentPage()',ctx);
 assert.equal((html.match(/Included · Open courses/g)||[]).length,3);
 assert.ok(!html.includes('Continue to PayPal'))
});
