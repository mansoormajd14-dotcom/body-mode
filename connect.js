const authClient=window.supabaseClient;
let member=null,access={},remotePosts=[],remoteReplies=[],loadingFeed=false,feedError='',billing=null,authReady=false,authBusy=false;
function message(error){toast(error?.message||String(error))}
function ok(result){if(result.error)throw result.error;return result.data}
async function run(button,fn){
 if(button?.disabled)return;
 if(button)button.disabled=true;
 try{await fn()}catch(error){message(error)}finally{if(button)button.disabled=false}
}
function authView(signup=false){
 return '<div class=authgrid><div class="hero bm-arena">'+art()+'<small>Body Mode</small><h1>Train on<br>your terms.</h1></div>'+panel(signup?'Create account':'Welcome back',form(signup?'join':'signin',(signup?input('name','Full name','','required maxlength=70 autocomplete=name'):'')+input('email','Email','','type=email required autocomplete=email')+input('password','Password','','type=password required '+(signup?'minlength=8 ':'')+'autocomplete='+(signup?'new-password':'current-password')),signup?'Create account':'Sign in')+'<div class="bm-signins"><button type="button" data-provider="google" onclick="googleLogin(this)">Continue with Google</button><button type="button" hidden data-provider="apple" onclick="providerLogin(this,this.dataset.provider)">Sign in with Apple</button><button type="button" hidden data-provider="facebook" onclick="providerLogin(this,this.dataset.provider)">Continue with Facebook</button></div><div class=tools>'+btn(signup?17:18,signup?'Sign in':'Create account','link')+'</div><p id=authNote role=status aria-live=polite></p></div>')
}
async function providerLogin(button,provider){
 if(!['apple','facebook'].includes(provider))return;
 const note=document.getElementById('authNote');
 await run(button,async()=>{
 note.textContent='';
 const enabled=await bodyModeSocial.availability();
 if(!button.isConnected)return;
 if(enabled[provider]!==true){note.textContent=(provider==='apple'?'Apple':'Facebook')+' sign-in is not enabled yet. Use Google or email.';return}
 ok(await authClient.auth.signInWithOAuth({provider,options:bodyModeSocial.options(provider,location.origin+'/')}))
 })
}
function googleLogin(button){run(button,async()=>ok(await authClient.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+'/'}})))}
async function signout(){
 sessionStorage.removeItem(checkoutKey);sessionStorage.removeItem(payDestination);
 ok(await authClient.auth.signOut({scope:'local'}));sessionStorage.removeItem('bodymode.spotify.session');location.replace('/#login');location.reload()
}
function checkedPlan(answers){
 const out={...defaults};for(const [k,[,opts]] of Object.entries(fields))if(Object.hasOwn(opts,answers?.[k]))out[k]=answers[k];return out
}
async function restoreMember(user){
 member=user;key='bodymode-connected-'+(user?.id||'guest');
 db={};try{db=JSON.parse(localStorage.getItem(key)||'{}')}catch{}
 p=db.p||{...defaults};state=db.current||{logs:{},swaps:{}};until=db.until||0;x=db.x||0;d=db.day??todayIndex();
 if(db.date&&db.date!==current){reset();d=todayIndex();save()}
 if(!member)return;
 if(window.bodyModeFree){access={beginner:true,pro:true,premium:true};liveAccess={...access};}else{
 const checks=await Promise.all(['beginner','pro','premium'].map(async plan=>{
 let {data,error}=await authClient.rpc('bodymode_non_paypal_access',{requested_plan:plan});
 if(error?.code==='PGRST202')({data,error}=await authClient.rpc('bodymode_can_open_course',{requested_plan:plan}));
 access[plan]=!error&&data===true;return error
 }));
 liveAccess={...access};
 if(checks.some(Boolean))toast('Course access could not be checked.');
 }
 const result=await authClient.from('fitness_profiles').select('answers').eq('user_id',member.id).maybeSingle();
 if(result.error){toast('Could not read your fitness profile.');return}
 const a=result.data?.answers;
 if(a){p=checkedPlan(a);db.profile={...a,name:String(a.name||member.user_metadata?.full_name||''),diet:Object.hasOwn(dietMeals,a.diet)?a.diet:'anything',meals:Math.max(2,Math.min(6,+a.meals||3))}}
 if(access.beginner)await pullEntries()
}
async function pullEntries(){
 const {data,error}=await authClient.from('training_center_entries').select('kind,entry_key,payload').eq('user_id',member.id).order('entry_key',{ascending:false}).limit(500);
 if(error){toast('Training entries could not be loaded.');return}
 db.meals=[];db.skills=[];db.recovery={};db.grocery={};db.weight={};db.targets={};
 const clean=v=>Object.fromEntries(Object.keys(metrics).map(k=>[k,Number(v[k])||0]));
 for(const {kind,entry_key:k,payload:v} of data){
 if(kind==='targets')db.targets=clean(v);
 if(kind==='grocery'){db.grocery[k]=!!v.checked;continue}
 if(!/^\d{4}-\d\d-\d\d/.test(k))continue;
 const date=k.slice(0,10);
 if(kind==='meal')db.meals.push({name:String(v.name),...clean(v),entryKey:k,date,nutrients:Array.isArray(v.nutrients)?v.nutrients.slice(0,21):null,portions:Array.isArray(v.portions)?v.portions.slice(0,18):null});
 if(kind==='measurement')db.weight[date]=+v.weight;
 if(kind==='recovery')db.recovery[date]={sleep:String(+v.sleep),energy:String(v.energy).replace(/[^a-z]/gi,''),soreness:String(v.soreness).replace(/[^a-z]/gi,''),lighter:v.lighter===true};
 if(kind==='skill')db.skills.push({move:String(v.movement).replace(/[^a-z -]/gi,''),reps:+v.reps,entryKey:k,date})
 }
}
async function saveEntry(kind,entry_key,payload){
 ok(await authClient.from('training_center_entries').upsert({user_id:member.id,kind,entry_key,payload},{onConflict:'user_id,kind,entry_key'}))
}
async function onlineForm(k,v,f){
 if(k==='signin'||k==='join'){
 if(authBusy)return;
 authBusy=true;
 const notice=document.querySelector('#authNote');
 try{
 const args={email:v.email.trim(),password:v.password};
 const data=ok(k==='signin'?await authClient.auth.signInWithPassword(args):await authClient.auth.signUp({...args,options:{emailRedirectTo:location.origin+'/',data:{full_name:v.name.trim()}}}));
 if(data.session){location.replace('/');location.reload()}else{f.reset();notice.textContent='Check your email to confirm your account before signing in.'}
 }catch(e){notice.textContent=e.message}finally{authBusy=false}
 return
 }
 if(k==='coach')return ask(v.q);
 if(k==='post'||k.startsWith('reply-')){
 const reply=k!=='post',table=reply?'community_comments':'community_posts';
 const record={user_id:member.id,body:v.body.trim()};
 if(!record.body)throw Error('Enter a message first.');
 if(reply)record.post_id=Number(k.slice(6));
 ok(await authClient.from(table).insert(record));f.reset();return refreshFeed()
 }
 if(k==='password'){ok(await authClient.auth.updateUser({password:v.password}));f.reset();toast('Password updated.');return}
 if(k==='profile'){
 if(pendingSets.size)throw Error('Wait for your set to finish saving.');
 if(!v.name.trim())throw Error('Enter a display name.');
 const a={...db.profile,...v};ok(await authClient.from('fitness_profiles').upsert({user_id:member.id,answers:a},{onConflict:'user_id'}));
 const next=checkedPlan(a);
 if(Object.keys(next).some(k=>next[k]!=p[k])){p=next;reset()}
 db.profile=a;save();go(4);toast('Profile saved to Body Mode.');return
 }
 const kind=({weight:'measurement',skills:'skill'})[k]||k;
 const key=kind==='targets'?'daily':kind==='meal'||kind==='skill'?(v.date||today())+':'+crypto.randomUUID():today();
 const payload=kind==='measurement'?{weight:+v.kg}:kind==='skill'?{movement:v.move,reps:+v.reps,loggedAt:new Date().toISOString()}:kind==='recovery'?{sleep:+v.sleep,energy:v.energy.toLowerCase(),soreness:v.soreness.toLowerCase(),lighter:!!v.lighter}:Object.fromEntries(Object.keys(metrics).map(m=>[m,+v[m]]));
 if(kind==='meal')payload.name=v.name;
 await saveEntry(kind,key,payload);await pullEntries();commit('Saved to Body Mode.')
}
async function updatePlan(next){
 if(pendingSets.size){toast('Wait for your set to finish saving.');return}
 if(member){const answers={...db.profile,...next};ok(await authClient.from('fitness_profiles').upsert({user_id:member.id,answers},{onConflict:'user_id'}));db.profile=answers}
 p=next;reset();go(0)
}
function deleteCloud(k,i){run(null,async()=>{
 const item=db[k][i];if(!confirm(window.bmText('Remove this entry from Body Mode?')))return;
 ok(await authClient.from('training_center_entries').delete().eq('user_id',member.id).eq('kind',k==='meals'?'meal':'skill').eq('entry_key',item.entryKey));await pullEntries();commit('Removed')
})}
function checkGrocery(box,name){run(null,async()=>{try{await saveEntry('grocery',name,{checked:box.checked});(db.grocery??={})[name]=box.checked;save()}catch(e){box.checked=!box.checked;throw e}})}
function coachPending(active){
 const note=document.getElementById('coachStatus');
 if(!note)return;
 if(active)note.textContent='Waiting for AI Coach…';
 else if(note.textContent==='Waiting for AI Coach…')note.textContent='';
 main.querySelectorAll('form button,button[onclick^="ask("]').forEach(b=>b.disabled=active);
 const field=main.querySelector('input[name=q]');if(field)field.readOnly=active
}
function confirmInApp(title, message, action) {
  return new Promise(resolve => {
    const dialog = document.createElement('dialog');
    dialog.setAttribute('aria-labelledby', 'bm-confirm-title');
    dialog.style.cssText = 'background:#17191c;color:white;border:1px solid #555;border-radius:18px;width:min(86vw,380px);padding:22px;margin:auto;line-height:1.5';
    dialog.innerHTML = '<h2 id="bm-confirm-title"></h2><p></p><button type="button" class="outline" autofocus>Cancel</button> <button type="button" class="primary"></button>';
    dialog.querySelector('h2').textContent = title;
    dialog.querySelector('p').textContent = message;
    const [cancel, accept] = dialog.querySelectorAll('button');
    accept.textContent = action;
    cancel.onclick = () => dialog.close('cancel');
    accept.onclick = () => dialog.close('accept');
    dialog.onclose = () => {
      dialog.remove();
      resolve(dialog.returnValue === 'accept');
    };
    document.body.append(dialog);
    dialog.showModal();
  });
}

async function ask(q){
 if(!member){go(17);return}
 if(!q.trim()||window.coaching)return;
 window.coaching=true;coachPending(true);
 try{
 const owner=member.id;
 const consent=await confirmInApp('Send to AI Coach?', 'Body Mode will send your question and up to three previous exchanges through Supabase to OpenAI for a reply. Avoid identifying or sensitive information.','Send to OpenAI');
 if(!consent || member?.id!==owner)return;
 const history=(db.chat||[]).slice(-3).flatMap(v=>[{role:'user',content:v.q},{role:'assistant',content:v.answer}]);
 const user=member.id,workout=plan()[todayIndex()];
 const {data,error}=await authClient.functions.invoke('ai-coach',{body:{question:q.trim(),history}});
 if(error)throw Error('Try again later.');
 if(!data?.reply)throw Error('No answer received.');
 if(member?.id!==user)return;
 (db.chat??=[]).push({q,answer:data.reply});save();if(page===7){render();main.querySelector('form').scrollIntoView({block:'nearest'})}
 }catch(e){const note=document.getElementById('coachStatus');if(note){
 const workout=plan()[todayIndex()],n=totals(today()),check=db.recovery?.[today()];
 const fallback=/what (is|are) (a )?(workout )?sets?\b/i.test(q)?'A set is a group of repetitions of one exercise performed before taking a break.':/protein|meal|calor/i.test(q)?'Today’s log has '+n.protein+' g of protein and '+n.calories+' kcal.':/sleep|recovery/i.test(q)?(check?'You recorded '+check.sleep+' hours of sleep.':'There is no recovery check-in for today.'):/progress|volume/i.test(q)?'This plan has '+Object.values(state.logs).filter(l=>l.done).length+' sets logged on this device.':/workout|train|exercise|today/i.test(q)?(workout?title(workout)+' · '+workout.exercises.map(e=>e.name+' ('+e.sets+' × '+e.reps+')').join(', '):'Today is a rest day.'):'I can show today’s workout, your logged protein, recovery or progress while AI is unavailable.';
 note.textContent='AI Coach unavailable. '+e.message;
 const box=document.createElement('div');box.className='bubble';box.textContent='Local guide · '+fallback;note.append(box)
 }else message(e)}finally{window.coaching=false;coachPending(false)}
}
async function refreshFeed(){
 if(loadingFeed||!member)return;
 loadingFeed=true;feedError='';if(page===9)main.innerHTML=feed();
 try{
 const posts=ok(await authClient.from('community_posts').select('id,user_id,body,created_at').order('created_at',{ascending:false}).limit(50));
 const replies=posts.length?ok(await authClient.from('community_comments').select('id,user_id,body,post_id,created_at').in('post_id',posts.map(p=>p.id)).order('created_at').limit(500)):[];
 remotePosts=posts;remoteReplies=replies
 }catch(e){feedError=e.message}finally{loadingFeed=false;if(page===9)main.innerHTML=feed()}
}
function deletePost(reply,id){if(!confirm(window.bmText('Delete this from the live community?')))return;run(null,async()=>{
 ok(await authClient.from(reply?'community_comments':'community_posts').delete().eq('user_id',member.id).eq('id',id));await refreshFeed()
})}
function feed(){
 const author=v=>v.user_id===member.id?'You':'Member '+esc(v.user_id.slice(0,5));
 const del=(v,b)=>v.user_id===member.id?`<button class=link onclick="deletePost(${b},${Number(v.id)})">Delete</button>`:'';
 return lead('Community','Live Body Mode feed. Posts and replies are visible to members.')+'<button class=outline onclick="refreshFeed()">Refresh feed</button><p role=status>'+esc(feedError||(loadingFeed?'Loading…':''))+'</p>'+panel('Share an update',form('post','<textarea class=wide aria-label="Message" name=body required maxlength=1200></textarea>','Post to community'))+remotePosts.map(v=>panel(author(v)+' · '+esc(new Date(v.created_at).toLocaleDateString()),'<p translate=no dir=auto>'+esc(v.body)+'</p>'+del(v,false)+remoteReplies.filter(b=>b.post_id===v.id).map(b=>row(author(b)+' · <span translate=no dir=auto>'+esc(b.body)+'</span>',del(b,true))).join('')+form('reply-'+Number(v.id),input('body','Reply','','required maxlength=800'),'Post reply'))).join('')
}
async function paypal(action,plan){
 if(navigator.userAgent.includes('BodyModeIOS/')&&action!=='verify')throw Error('Web checkout unavailable in this app.');
 const session=ok(await authClient.auth.getSession()).session;
 const res=await fetch('/api/paypal/'+action,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+(session?.access_token||'')},body:JSON.stringify({plan})});
 const data=await res.json().catch(()=>null);
 if(!data||res.status===503||res.status===404)throw Error('PayPal is unavailable. Check your payment status before trying again.');
 if(!res.ok)throw Error(data.error||'Could not reach PayPal. Please retry.');return data
}
const checkoutPlans=['beginner','pro','premium'];
const checkoutKey='bm.membership.plan';
let paying=false,liveAccess={},expiryTimer,checking=false;
async function refreshBilling(){
 if(!member||paying||checking||location.origin!=='https://bodymode.net'||!authReady)return;
 checking=true;
 const previous=billing;
 try{
  const data=await paypal('verify');
  if(previous!==billing||paying)return;
  const changed=data.active!==previous?.active||data.plan!==previous?.plan||data.status!==previous?.status;
  await syncPayment(data);if(changed)render()
 }catch{}finally{checking=false}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshBilling()});
setInterval(()=>{if(!document.hidden&&billing?.active)refreshBilling()},120000);
const payDestination='bm.payment.next';
function paidPage(n){return n===3?'pro':[6,19].includes(n)?'premium':[0,1,2,5,10,16].includes(n)?'beginner':null}
function checkoutDestination(){
 const next=Number(sessionStorage.getItem(payDestination)??4);
 sessionStorage.removeItem(payDestination);sessionStorage.removeItem(checkoutKey);
 return paidPage(next)&&access[paidPage(next)]?next:4
}
async function syncPayment(data){
 const load=!access.beginner;
 const active=applyPayment(data);
 if(active&&load)await pullEntries().catch(()=>toast('Training entries could not be loaded.'));
 return active
}
function applyPayment(data){
 billing=data;
 clearTimeout(expiryTimer);
 if(data.until&&data.active){
  const expire=()=>{
   if(billing!==data)return;
   const left=Date.parse(data.until)-Date.now();
   if(left>0){expiryTimer=setTimeout(expire,Math.min(left,86400000));return}
   billing={active:false,status:'EXPIRED'};access={...liveAccess};render();refreshBilling()
  };
  expiryTimer=setTimeout(expire,Math.max(0,Math.min(Date.parse(data.until)-Date.now(),86400000)))
 }
 access={...liveAccess};
 if(!data.active||!checkoutPlans.includes(data.plan)||!(Date.parse(data.until)>Date.now())){return false}
 if(location.origin==='https://bodymode.net'&&Date.parse(data.until)>Date.now()){
  for(const tier of checkoutPlans.slice(0,checkoutPlans.indexOf(data.plan)+1))access[tier]=true;
 }
 return !!access[data.plan]
}
function payAction(action,plan,button){
 if(paying)return;
 if(!member){if(checkoutPlans.includes(plan))sessionStorage.setItem(checkoutKey,plan);go(17);return}
 if(window.bodyModeFree&&action==='checkout')return;
 if(action==='cancel'&&!confirm(window.bodyModeFree?'Cancel renewal? Free course access will continue.':'Cancel this PayPal subscription? Paid access will end immediately.'))return;
 const notice=document.getElementById('paymentNotice');
 const subscribedBefore=billing?.active;
 const label=button.textContent;
 paying=true;button.disabled=true;button.textContent=action==='checkout'?'Opening PayPal…':'Checking…';
 if(notice)notice.textContent='';
 return paypal(action,plan).then(async data=>{
  if(action==='checkout'&&data.approval){
   const target=new URL(data.approval);
   if(target.origin!=='https://www.paypal.com'||target.username||target.password)throw Error('Invalid PayPal approval link.');
   sessionStorage.removeItem(checkoutKey);location.assign(target.href);return
  }
  if(await syncPayment(data)&&action!=='cancel'&&(action==='checkout'||(!subscribedBefore&&sessionStorage.getItem(payDestination)))){go(checkoutDestination());return}render()
 }).catch(e=>{
  if(notice){notice.textContent=e.message;notice.scrollIntoView({block:'nearest'})}else message(e)
 }).finally(()=>{paying=false;button.disabled=false;button.textContent=label})
}
function paymentPage(){
 if(window.bodyModeFree){
  const levels=lead('Free courses','All three levels are open. Start anywhere and keep your progress.')+'<div class=membership-grid>'+['Beginner','Pro','Premium'].map((name,i)=>panel(name,courseBenefits(i,true)+'<button class=primary onclick="chooseCourse('+i+')">Open '+name+'</button>')).join('')+'</div>';
  return levels+(member&&billing?.status!=='NONE'?panel('Existing subscriptions','Free access does not cancel an existing PayPal renewal. '+esc(billing?.status||'')+'<div class=tools><button onclick="payAction(&quot;verify&quot;,null,this)">Check status</button>'+(['ACTIVE','SUSPENDED'].includes(billing?.status)?'<button onclick="payAction(&quot;cancel&quot;,null,this)">Cancel subscription</button>':'')+'</div>'):'' )+tools(14,0)
 }
 if(navigator.userAgent.includes('BodyModeIOS/'))return lead('Membership','Your current course access')+panel('Body Mode',checkoutPlans.map(plan=>row(plan,access[plan]?'Included':'Locked')).join('')+tools(11,14));
 const choice=sessionStorage.getItem(checkoutKey);
 const subscribed=['ACTIVE','SUSPENDED'].includes(billing?.status);
 function paymentButton(plan){
  if(liveAccess[plan])return '<button class="payButton" onclick="go(11)">Included · Open courses</button>';
  if(subscribed){
   if(!billing.active)return '<p>Verify your subscription before continuing.</p>';
   if(plan===billing.plan)return '<button class="payButton" onclick="go(11)">Current plan · Open courses</button>';
   return access[plan]?'<p class=accent>Included in your plan ✓</p>':'<p>Requires a separate plan. Manage your subscription below.</p>'
  }
  if(billing?.status==='APPROVAL_PENDING'&&billing.plan!==plan)return '<p>Another plan is awaiting approval.</p>';
  return `<button class="payButton" onclick="payAction('checkout','${plan}',this)">${member?(billing?.status==='APPROVAL_PENDING'?'Resume PayPal checkout':'Continue to PayPal'):'Sign in to pay with PayPal'}</button>`
 }
 const status=billing?.active?'Verified subscription · '+billing.plan:billing?.status==='APPROVAL_PENDING'?'Awaiting PayPal approval':billing?.status==='NONE'?'No PayPal subscription found':billing?.status||'';
 return lead('Membership',liveAccess.premium?'Your account already includes all three plans.':billing?.active?'Your verified plan and course access':'Choose a monthly plan and review it on PayPal.')+
 '<div class="payIntro"><strong>PayPal</strong> · Monthly billing · Review before paying</div><p id="paymentNotice" role="alert" aria-live="polite">'+esc(billing?.notice||'')+'</p>'+
 '<div class="membership-grid payGrid">'+checkoutPlans.map((plan,i)=>panel(['Beginner','Pro','Premium'][i],
 (choice===plan?'<p class=accent>Your selection</p>':'')+
 '<div class=num>₪'+[29,49,79][i]+' <span>/ month</span></div>'+
 paymentButton(plan)+
 courseBenefits(i,true)+(liveAccess[plan]?'<p class=accent>Live course access ✓</p>':''))).join('')+
 '</div><p>Monthly subscription. Review the price and recurring payments on PayPal before approving.</p>'+
 (member?panel('Subscription status',esc(status)+'<div class=tools><button onclick="payAction(&quot;verify&quot;,null,this)">Check PayPal status</button>'+(['ACTIVE','SUSPENDED'].includes(billing?.status)?'<button onclick="payAction(&quot;cancel&quot;,null,this)">Cancel subscription</button>':'')+'</div>'):'')+tools(14,0)
}
async function deleteAccount(button) {
  const target = member?.id;
  if (!target) return;
  const confirmed = await confirmInApp('Delete account?',
    'Delete ' + member.email + ' and all associated personal data? Any linked active PayPal subscription will be cancelled. This cannot be undone.', 'Permanently delete'
  );

  if (!confirmed) return;

  await run(button, async () => {
    const session = ok(
      await authClient.auth.getSession()
    ).session;

    if (session?.user?.id !== target || member?.id !== target) {
      throw new Error('Please sign in again.');
    }

    const response = await fetch('/api/delete-account', {
      method: 'POST',
      headers: {
        'X-Confirm-User': target,
        Authorization: 'Bearer ' + session.access_token,
        'Content-Type': 'application/json'
      }
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(
        result.error || 'Account deletion failed.'
      );
    }

    let cleared = true;
    try { localStorage.removeItem('bodymode-connected-' + target); } catch { cleared = false; }
    for (const key of ['bodymode.spotify.session','bodymode.spotify.oauth','bm.spotify.callback','bm.music.return']) {
      try { sessionStorage.removeItem(key); } catch { cleared = false; }
    }
    try { sessionStorage.setItem('bm-deletion-complete', cleared ? '1' : 'storage'); } catch {}

    try {
      await authClient.auth.signOut({ scope: 'local' });
    } finally {
      location.replace('/#login');
    }
  });
}

function accountPage(){
 const methods=[...new Set((member.identities||[]).map(row=>row.provider).filter(k=>['google','email','apple','facebook'].includes(k)))];
 const badges=methods.map(k=>'<span translate=no>'+({google:'Google',apple:'Apple',facebook:'Facebook',email:'Email'})[k]+'</span>').join('');
 return lead('Account',esc(member.email))+(badges?'<div class="bm-identities"><small>Sign-in methods</small>'+badges+'</div>':'')+panel('Body Mode',row('Live access',Object.keys(access).filter(k=>access[k]).join(', ')||'No active course')+tools(13,12,8)+'<button class=outline onclick="run(this,signout)">Sign out</button>')+panel('Change password',form('password',input('password','New password','','type=password autocomplete=new-password minlength=8 required'),'Save password'))+panel('This device','<p>Workout history and coach conversations are cached for this account on this device. Sign out before sharing it.</p><button class=outline onclick="backup()">Download my data</button>')+panel('Delete account','<p>Permanently delete your account and associated personal data. This action cannot be undone.</p><button type="button" class="outline" style="color:#ff5555;border-color:#a83c3c" onclick="deleteAccount(this)">Delete my account</button>')
}
function showAuth(signup=false){
 main.innerHTML=authView(signup);
 try {
   const deleted=sessionStorage.getItem('bm-deletion-complete');
   if(deleted){
     document.getElementById('authNote').textContent=deleted==='storage'
       ? 'Your account has been deleted. Some local data could not be cleared. Clear this app’s data on your device.'
       : 'Your account has been deleted.';
     sessionStorage.removeItem('bm-deletion-complete');
   }
 } catch {}
 bodyModeSocial.refresh(main.querySelector('.bm-signins'));
}
function connectedView(){
 if(!authReady){main.innerHTML=lead('Connecting to Body Mode…');return true}
 if(!member&&![15,11,12,17,18,20].includes(page)){showAuth();return true}
 if([17,18,14].includes(page)){if(member)main.innerHTML=accountPage();else showAuth(page===18);return true}
 if(page===11){window.academy();return true}
 if(page===12){main.innerHTML=paymentPage();return true}
 if(page===9){main.innerHTML=feed();refreshFeed();return true}
 if(page===20){main.innerHTML=lead('Connection','The connected edition needs internet access. Local workout history stays on this device.')+tools(4,14);return true}
 const required=paidPage(page);
 if(required&&!access[required]){sessionStorage.setItem(payDestination,String(page));main.innerHTML=paymentPage();return true}
 return false
}
async function boot(){
 const initialURL=location.href;
 try{
 const session=ok(await authClient.auth.getSession()).session;
 const user=session?ok(await authClient.auth.getUser()).user:null;
 await restoreMember(user);authReady=true;
 authClient.auth.onAuthStateChange((event,s)=>{if(event==='SIGNED_OUT'||event==='SIGNED_IN'&&member&&s?.user.id!==member.id){sessionStorage.removeItem('bodymode.spotify.session');location.replace('/#login');location.reload()}});
 const returned=new URL(initialURL).searchParams.get('paypal');
 if((!returned||returned==='cancel')&&user&&location.origin==='https://bodymode.net'){
  try{await syncPayment(await paypal('verify'))}catch{billing={status:'Payment verification unavailable.'}}
 }
 if(returned){
  history.replaceState({},'','/#billing');
  if(returned==='cancel')billing={...billing,notice:'Checkout cancelled. No new access granted.'};
  else if(returned==='return'&&user){
   try{
    const verified=await paypal('verify');
    if(await syncPayment(verified))history.replaceState({},'','/#'+routes[checkoutDestination()]);
    else billing={...verified,notice:'Payment not confirmed. Check PayPal status before trying again.'}
   }catch(e){billing={status:e.message}}
  }else billing={status:'Sign in to verify your payment.'}
 }
 let result=bodyModeSocial.finish(initialURL,!!user);
 if(user&&!new URL(initialURL).searchParams.has('paypal')){
  const loginTime=Number(sessionStorage.getItem('bm.music.login'));
  sessionStorage.removeItem('bm.music.login');
  if(Date.now()-loginTime<900000&&loginTime<=Date.now()&&(!location.hash||result==='dashboard'||location.hash==='#home'))result='music';
 }
 if(result)history.replaceState({},'','/#'+result);
 if(user&&!returned&&checkoutPlans.includes(sessionStorage.getItem(checkoutKey))&&(result==='dashboard'||!location.hash))history.replaceState({},'','/#billing');
 if(!user&&!location.hash)history.replaceState({},'','/#home');
 route();
 if(result==='login'){const note=document.getElementById('authNote');if(note)note.textContent='Sign-in was not completed. Try again or use email.'}
 }catch(e){authReady=true;main.innerHTML=lead('Could not connect',esc(e.message))+'<button class=primary onclick="location.reload()">Retry</button><button class=outline onclick="run(this,signout)">Clear session</button>'}
}
