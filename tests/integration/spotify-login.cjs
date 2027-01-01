const {JSDOM}=require('jsdom');
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('public-site/'+f,'utf8');
const state='a'.repeat(64);
for(const field of ['code','error']){
 const link={},events=[];
 const context=vm.createContext({
  URLSearchParams,document:{getElementById:()=>link},history:{replaceState:()=>events.push('scrub')},
  location:{search:'?state=ios1.'+state+'&'+field+'=test%2Bvalue&extra=ignored',replace:u=>events.push(u)}
 });
 for(const [,script] of read('music.html').matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(script,context);
 assert.deepEqual(events,['scrub','net.bodymode.app.spotify://return?state=ios1.'+state+'&'+field+'=test%2Bvalue']);
 assert.equal(link.href,events[1]);
}
(async()=>{
for(const scenario of ['success','declined','expired','wrong owner','wrong state','missing code']){
 const w=new JSDOM(read('iphone.html'),{url:'https://bodymode.net/iphone.html#music',runScripts:'outside-only'}).window;
 const pending={owner:scenario==='wrong owner'?'different':'tester',started:Date.now()-(scenario==='expired'?610000:0),state,verifier:'v'.repeat(64)};
 const params=new URLSearchParams({state:scenario==='wrong state'?'different':state});
 if(scenario==='declined')params.set('error','access_denied');
 else params.set('code',scenario==='missing code'?'':'fixture');
 w.sessionStorage.setItem('bodymode.spotify.oauth',JSON.stringify(pending));
 w.sessionStorage.setItem('bm.spotify.callback','?'+params);
 let exchanges=0,ready=false;
 Object.assign(w,{BodyModeSpotifyClientId:'fixture',member:{id:'tester'},db:{},supabaseClient:{auth:{getUser:async()=>({data:{user:w.member}}),onAuthStateChange(){}}},
 spotifyReady:s=>{ready=!!s},openSpotifyDock(){},fetch:async(url,options)=>{
  if(url.endsWith('/api/token')){
   exchanges++;
   assert.equal(options.body.get('code_verifier'),pending.verifier);
   assert.equal(options.body.get('redirect_uri'),'https://bodymode.net/music.html');
   return {ok:true,json:async()=>({access_token:'fixture',expires_in:3600})};
  }
  return {ok:true,status:200,json:async()=>({items:[],devices:[]})}
 }});
 await w.eval(read('spotify-account.js'));
 assert.equal(exchanges,scenario==='success'?1:0,scenario);
 assert.equal(ready,scenario==='success',scenario);
 assert.equal(w.sessionStorage.getItem('bm.spotify.callback'),null);
 assert.equal(w.document.getElementById('spotify-connect').disabled,false);
 assert.equal(w.document.getElementById('spotify-connect').hidden,ready);
 w.close();
}
console.log('Spotify callback and account checks OK');
})().catch(e=>{console.error(e);process.exit(1)});
