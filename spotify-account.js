'use strict';
(async()=>{
const el=id=>document.getElementById(id),studio=window.BMStudioSpotify,auth=window.supabaseClient?.auth,client_id=window.BodyModeSpotifyClientId;
const connect=el('spotify-connect'),disconnect=el('spotify-disconnect'),status=el('spotify-account-status'),info=el('sp-info'),picker=el('sp-picker'),devices=el('sp-devices'),notice=el('device-status');
const pendingKey='bodymode.spotify.oauth',savedKey='bodymode.spotify.session',redirect_uri=location.origin+'/music.html';
let owner,session,renewing,epoch=0,blockUntil=0,playing=null,updated=0,shown=false,busy=false,requestNo=0,pick=null,lists=[],songs=[],playOffset=0,songOffset=0,moreLists=false,moreSongs=false,deviceId='',issue=0,revision=0;
const secureRandom=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('');
const valid=id=>/^[A-Za-z0-9]{22}$/.test(id);
const msg=e=>e?.message||'Spotify could not complete the request.';
let deck=null
function miniDraw(){
 if(!deck||!deck.isConnected||!deck.querySelector('input[type=range]'))return
 const range=deck.querySelector('input'),length=playing?.item?.duration_ms||0
 range.disabled=!length||!!playing?.actions?.disallows?.seeking
 range.max=Math.max(1,length-1)
 if(range!==document.activeElement)range.value=el('sp-progress').value
 deck.querySelector('time').textContent=el('sp-time').textContent+' / '+displayTime(length)
}
function deckState(){
 if(!deck||deck.classList.contains('studio-player'))return
 const q=s=>deck.querySelector(s)
 if(!session){deck.replaceChildren();const b=control('Connect Spotify',()=>{if(confirm('Open Spotify sign-in? Saved sets stay in your history.'))connect.click()});deck.append(b);return}
 if(!q('strong'))return;const item=playing?.item
 q('strong').textContent=item?.name||'Choose your soundtrack'
 q('small').textContent=item?.artists?.map(a=>a.name).join(', ')||'Spotify Connect · Premium'
 q('a').href=valid(item?.id)?'https://open.spotify.com/track/'+item.id:'https://open.spotify.com/'
 const url=item?.album?.images?.[1]?.url||item?.album?.images?.[0]?.url
 const art=q('img')
 if(/^https:\/\/(i\.scdn\.co|image-cdn-ak\.spotifycdn\.com)\//.test(url)){art.hidden=false;if(art.src!==url)art.src=url}else{art.hidden=true;art.removeAttribute('src')}
 q('.play').textContent=playing?.is_playing?'Ⅱ Pause':'▶ Play'
 q('.shuffle').setAttribute('aria-pressed',String(!!playing?.shuffle_state))
 q('.repeat').textContent='Repeat · '+(playing?.repeat_state||'off')
 q('.repeat').setAttribute('aria-pressed',String(['context','track'].includes(playing?.repeat_state)))
 deck.classList.toggle('playing',!!playing?.is_playing)
 miniDraw()
}
window.mountSoundtrack=host=>{
 deck=host;host.className='work-deck'
 if(!session||owner!==member?.id){
 if(studio){
   const clean=studio.localPlayer(host)
   return ()=>{clean();if(deck===host)deck=null}
 }
 const b=control('Connect Spotify · Premium',()=>{if(confirm('Open Spotify sign-in? Saved sets stay in your history.'))connect.click()})
 b.disabled=!client_id;host.append(b);b.addEventListener("click",()=>{if(!owner)b.textContent="Sign in first · Retry"})
 const a=document.createElement('a');a.href='https://open.spotify.com/';a.target='_blank';a.rel='noopener noreferrer';a.textContent='Open Spotify ↗';host.append(a)
 return ()=>{if(deck===host)deck=null}
 }
 host.innerHTML='<div class="now"><img hidden referrerpolicy="no-referrer" alt=""><div><a target="_blank" rel="noopener noreferrer">SPOTIFY ↗</a><strong></strong><small></small></div><i aria-hidden=true></i></div><div class="timeline"><input type=range min=0 aria-label="Track position"><time></time></div><div class="transport"><button class="prev" aria-label="Previous track">❙◀</button><button class="play"></button><button class="next" aria-label="Next track">▶❙</button><button class="songs">Songs</button></div><details><summary>Mix & devices</summary><button class="shuffle">Shuffle</button><button class="repeat"></button><select aria-label="Spotify playback device"></select><button class="scan">Refresh devices</button><p>Assign a playlist to each stage. Tap its name to start playback.</p><div class="stages"></div></details><output role=status></output>'
 const q=s=>host.querySelector(s)
 const audioTarget=document.createElement('label')
 audioTarget.textContent='Spotify playback device'
 audioTarget.append(q('select'),q('.scan'))
 q('details').before(audioTarget)
 q('summary').textContent='Shuffle, repeat & workout playlists'
 let renderedLists=null
 q('.play').onclick=()=>command(playing?.is_playing?'pause':'play')
 q('.prev').onclick=()=>command('previous')
 q('.next').onclick=()=>command('next')
 q('.songs').textContent='My playlists';q('.songs').onclick=()=>openList(null)
 q('.shuffle').onclick=()=>command('shuffle',undefined,{state:String(!playing?.shuffle_state)})
 q('.repeat').onclick=()=>command('repeat',undefined,{state:({off:'context',context:'track',track:'off'})[playing?.repeat_state]||'context'})
 q('input').onchange=e=>{command('seek',undefined,{position_ms:String(Math.floor(+e.target.value))});e.target.blur()}
 q('input').oninput=e=>{q('time').textContent=displayTime(+e.target.value)}
 function refresh(){
 if(deck!==host||!session)return
 const select=q('select');if(select!==document.activeElement)select.replaceChildren(...Array.from(devices.options,o=>new Option(o.text,o.value)));select.value=deviceId
 q('output').textContent=notice.textContent||el('sp-device-note').textContent
 const signature=JSON.stringify(allLists().map(item=>[item.id,item.name]))
 if(renderedLists===signature)return
 renderedLists=signature
 const stages=q('.stages');stages.replaceChildren()
 const pins=db.spotifyStages??={}
 const extra=document.createElement('details'),title=document.createElement('summary')
 title.textContent='Workout playlists · Mood & Gym DJ';extra.append(title)
 for(const label of ['Warm-up','Working sets','Cooldown','Upper body','Lower body','Full body','Beast','Recovery','Quick','Comeback']){
 const choice=document.createElement('select');choice.setAttribute('aria-label',label+' playlist')
 choice.add(new Option('Choose playlist',''))
 for(const row of allLists())choice.add(new Option(row.name,row.id))
 const start=control(label,()=>{if(valid(choice.value))command('play',{context_uri:'spotify:playlist:'+choice.value})})
 choice.value=pins[label]||'';start.disabled=!choice.value
 choice.onchange=()=>{pins[label]=choice.value;start.disabled=!choice.value;save()}
 const group=label==='Warm-up'||label==='Working sets'||label==='Cooldown'?stages:extra
 group.append(start,choice)
 if(group===extra){
   const share=control('Share '+label,async()=>{
     if(!valid(choice.value))return
     const url='https://open.spotify.com/playlist/'+choice.value
     try{if(navigator.share)await navigator.share({url});else{await navigator.clipboard.writeText(url);q('output').textContent='Playlist link copied.'}}catch(e){if(e.name!=='AbortError')q('output').textContent='Unable to share.'}
   })
   group.append(share)
 }
 }
 stages.append(extra)
 }
 q('select').onchange=e=>{devices.value=e.target.value;devices.onchange()}
 q('.scan').onclick=async()=>{await scan();refresh()}
 const observer=new MutationObserver(refresh)
 for(const node of [devices,notice,el('spotify-playlists'),el('sp-device-note')])observer.observe(node,{childList:true,subtree:true})
 refresh();deckState()
 if(!shown)window.openSpotifyDock()
 if(!devices.options.length)scan()
 sync()
 return ()=>{observer.disconnect();if(deck===host)deck=null}
}

function clear(reason){
 epoch++;revision++;session=null;playing=null;requestNo++;sessionStorage.removeItem(savedKey);sessionStorage.removeItem(pendingKey);
 lists=[];songs=[];pick=null;deviceId='';devices.replaceChildren();el('sp-rows').replaceChildren();el('spotify-playlists').replaceChildren();picker.close();
 el('sp-library').hidden=disconnect.hidden=true;connect.hidden=false;connect.disabled=false;status.textContent=reason;
 deckState();window.spotifyReady(null)
}
auth?.onAuthStateChange((event,s)=>{if(owner&&event!=='INITIAL_SESSION'&&s?.user?.id!==owner){owner=null;clear('Sign in again to connect Spotify.')}});
async function exchange(params){
 const res=await fetch('https://accounts.spotify.com/api/token',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id,...params})});
 if(!res.ok){
 if(res.status===400&&params.code)throw Error('Spotify sign-in expired or the return link was rejected. Tap Connect Spotify to try again.');
 if(res.status===400&&params.refresh_token)clear('Please reconnect Spotify.');throw Error('Spotify could not renew or start the session. Try connecting again.')}
 const r=await res.json();if(!r.access_token||!Number.isFinite(r.expires_in))throw Error('Spotify returned an incomplete session.');
 return {owner,token:r.access_token,refresh:r.refresh_token||params.refresh_token,expiresAt:Date.now()+r.expires_in*1000}
}
function storeSession(s){session=s;sessionStorage.setItem(savedKey,JSON.stringify(s))}
async function authorized(){
 if(!session)throw Error('Connect Spotify in Music.');
 if(session.expiresAt>Date.now()+60000)return session.token;
 if(!session.refresh){clear('Spotify session expired.');throw Error('Reconnect Spotify in Music.')}
 if(!renewing){const ver=epoch;renewing=exchange({grant_type:'refresh_token',refresh_token:session.refresh}).then(s=>{if(ver!==epoch)throw Error('Session changed.');storeSession(s);return s.token}).finally(()=>renewing=null)}
 return renewing
}
async function api(path,method='GET',body,retry=true){
 if(blockUntil>Date.now())throw Error('Spotify is busy. Try again shortly.');
 const ver=epoch,token=await authorized();
 const res=await fetch('https://api.spotify.com/v1/'+path,{method,cache:'no-store',headers:{Authorization:'Bearer '+token,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});
 if(ver!==epoch)throw Error('Spotify disconnected.');
 if(retry&&method==='GET'&&[502,503,504].includes(res.status)){await new Promise(done=>setTimeout(done,900));if(ver!==epoch)throw Error('Spotify disconnected.');return api(path,method,body,false)}
 if(res.status===401){clear('Reconnect Spotify to continue.');throw Error('Reconnect Spotify to continue.')}
 if(res.status===429){blockUntil=Date.now()+1000*(+res.headers.get('Retry-After')||30);throw Error('Spotify is limiting requests. Please wait.')}
 if(res.status===403)throw Error(path.includes('/items?')?'Spotify limits song lists to playlists you own or collaborate on. You can still try Play playlist.':path.includes('player')?'Spotify denied playback. Check Premium and device permissions.':'Spotify denied access. Check the app’s allowed users and permissions.');
 if(res.status===404)throw Error(path.includes('player')?'Open Spotify on your computer or phone, then refresh devices.':'Spotify could not find this playlist.');
 if(!res.ok)throw Error('Spotify request failed ('+res.status+'). Try again.');
 if(res.status===204||method!=='GET')return null;
 return res.json()
}
window.addEventListener('pageshow',event=>{
 if(event.persisted&&!session){
  connect.disabled=false;
  status.textContent='Spotify sign-in did not finish. Tap Connect Spotify to retry.'
 }
});
connect.onclick=async()=>{
 connect.disabled=true;
 try{
 if(!client_id)throw Error('Spotify configuration is missing. Reload Body Mode and try again.');
 status.textContent='Opening Spotify…';
 sessionStorage.removeItem('bm.spotify.callback');
 const account=studio?.owner||(await auth?.getUser())?.data?.user?.id;
 if(!account||(!studio&&account!==member?.id))throw Error('Sign in to Body Mode again, then reconnect Spotify.');
 owner=account;
 const verifier=secureRandom(),state=secureRandom(),hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier));
 const code_challenge=btoa(String.fromCharCode(...new Uint8Array(hash))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
 sessionStorage.setItem(pendingKey,JSON.stringify({owner,verifier,state,started:Date.now()}));
 sessionStorage.setItem('bm.music.return',String(window.lastMusicPage||0));
 location.assign('https://accounts.spotify.com/authorize?'+new URLSearchParams({client_id,redirect_uri,response_type:'code',code_challenge_method:'S256',code_challenge,state,scope:'playlist-read-private playlist-read-collaborative user-read-playback-state user-modify-playback-state'}))
 }catch(e){connect.disabled=false;status.textContent=msg(e)}
};
disconnect.onclick=()=>clear('Disconnected. Playback on a remote device may continue.');
function displayTime(ms){const n=Math.floor((ms||0)/1000);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')}
function draw(){
 if(!shown)return;
 const length=playing?.item?.duration_ms||0,elapsed=Math.min(length,(playing?.progress_ms||0)+(playing?.is_playing?Date.now()-updated:0));
 el('sp-progress').max=length||1;el('sp-progress').value=elapsed;
 el('sp-time').textContent=displayTime(elapsed);el('sp-length').textContent=displayTime(length);miniDraw()
}
function displayState(data){
 playing=data;updated=Date.now();
 el('device-track').textContent=data?.item?.name||'Choose a song';
 el('sp-artist').textContent=[data?.item?.artists?.map(a=>a.name).join(', '),data?.device?.name].filter(Boolean).join(' · ')||'Spotify Connect';
 for(const op of ['play','pause']){const btn=document.querySelector('[data-cmd='+op+']');if(btn)btn.hidden=op==='play'?!!data?.is_playing:!data?.is_playing}
 draw();deckState()
}
async function sync(){
 if(!session||!shown||busy||document.hidden)return;
 const n=++issue;
 try{const data=await api('me/player');if(n!==issue||busy||!shown)return;displayState(data);notice.textContent=data?(data.device?.name?(data.is_playing?'Playing on ':'Paused on ')+data.device.name:''):'Choose a playback device and playlist.'}catch(e){notice.textContent=msg(e)}
}
window.onDockMode=mode=>{shown=mode==='device';if(shown)draw()};
setInterval(draw,1000);setInterval(sync,12000);document.addEventListener('visibilitychange',sync);
async function scan(){
 try{
 const data=await api('me/player/devices'),items=(data?.devices||[]).filter(d=>d.id&&!d.is_restricted);
 devices.replaceChildren(new Option('Active Spotify device',''));
 for(const d of items)devices.add(new Option(d.name+(d.is_active?' · active':''),d.id));
 if(!items.some(d=>d.id===deviceId))deviceId='';
 if(!deviceId){
   const previous=sessionStorage.getItem('bm.spotify.device.'+owner)
   deviceId=items.find(d=>d.id===previous)?.id||items.find(d=>d.is_active)?.id||(items.length===1?items[0].id:'')
 }
 devices.value=deviceId;
 el('sp-device-note').textContent=!items.length?'Open Spotify on your phone or computer, then tap Refresh.':!deviceId?'Select a playback device above.':''
 }catch(e){el('sp-device-note').textContent=msg(e)}
}
el('sp-rescan').onclick=scan;devices.onchange=()=>{deviceId=devices.value;sessionStorage.setItem('bm.spotify.device.'+owner,deviceId);notice.textContent='Press Play to use the selected device.'};
async function command(op,body,params={}){
 if(busy)return;busy=true;issue++;
 try{
 const query=new URLSearchParams(params);if(deviceId)query.set('device_id',deviceId);const target=query.toString()?'?'+query:'';
 await api('me/player/'+op+target,['previous','next'].includes(op)?'POST':'PUT',body);
 if(!shown)window.openSpotifyDock();picker.close();notice.textContent='Updating playback…';
 if(studio)status.textContent='Connected · Use My playlists to choose your music.';
 if(playing&&['pause','play'].includes(op)&&!body)displayState({...playing,progress_ms:Number(el('sp-progress').value),is_playing:op==='play'});
 setTimeout(sync,650);setTimeout(sync,2400)
 }catch(e){notice.textContent=info.textContent=msg(e);toast(msg(e));if(!deviceId)scan()}finally{busy=false}
}
for(const b of document.querySelectorAll('[data-cmd]'))b.onclick=()=>command(b.dataset.cmd);
function control(text,click){const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=click;return b}
window.addDeviceChoice=(row,type,id,playlist)=>{if(session&&valid(id))row.append(control('Play',()=>command('play',type==='track'?(playlist?{context_uri:'spotify:playlist:'+playlist,offset:{uri:'spotify:track:'+id}}:{uris:['spotify:track:'+id]}):{context_uri:'spotify:'+type+':'+id})))};
function rowButton(title,detail,click){
 const b=control('',click);b.className='sp-row';
 const span=document.createElement('span'),btitle=document.createElement('b'),sub=document.createElement('small');btitle.textContent=title;sub.textContent=detail;span.append(btitle,sub);b.append(span,document.createTextNode('›'));return b
}
function allLists(){
 const pinned=[];
 for(const url of db.spotify||[]){
  const id=String(url).match(/^https:\/\/open\.spotify\.com\/playlist\/([a-zA-Z0-9]{22})/)?.[1];
  if(id&&!pinned.some(x=>x.id===id))pinned.push({id,name:db.musicNames?.[url]||lists.find(x=>x.id===id)?.name||'Playlist · '+id.slice(0,7),detail:'Saved in Body Mode'});
 }
 return pinned.concat(lists.filter(x=>!pinned.some(y=>y.id===x.id)))
}
window.updateSpotifyLists=()=>{if(session)renderLists()};
function renderRows(){
 const q=el('sp-search').value.trim().toLowerCase(),rows=el('sp-rows');rows.replaceChildren();
 let values=pick?songs:allLists();
 for(const item of values){
 if(![item.name,item.detail].join(' ').toLowerCase().includes(q))continue;
 rows.append(rowButton(item.name,item.detail,()=>pick?command('play',{context_uri:'spotify:playlist:'+pick.id,offset:{position:item.position}}):openList(item)))
 }
 info.textContent=rows.childElementCount?rows.childElementCount+(pick?' songs':' playlists'):q?'No matches in the loaded list.':'Nothing to show yet.';
 el('sp-more').hidden=!(pick?moreSongs:moreLists)
}
function renderLists(){
 const holder=el('spotify-playlists');holder.replaceChildren();
 for(const item of allLists())holder.append(rowButton(item.name,item.detail,()=>openList(item)));
 el('spotify-more').hidden=!moreLists
}
async function loadPage(){
 const current=pick,ver=++requestNo,offset=pick?songOffset:playOffset;
 el('sp-more').disabled=el('spotify-more').disabled=true;
 info.textContent='Loading…';
 try{
 const r=await api((current?'playlists/'+current.id+'/items':'me/playlists')+'?limit=20&offset='+offset);
 if(ver!==requestNo)return;
 const values=r.items||[];
 values.forEach((entry,i)=>{
 const it=current?(entry?.item||entry?.track):entry;
 if(!it||!valid(it.id)||it.is_local||entry.is_local||it.is_playable===false||current&&it.type!=='track')return;
 const row={id:it.id,name:it.name||'Untitled',detail:current?[it.artists?.map(a=>a.name).join(', '),displayTime(it.duration_ms)].filter(Boolean).join(' · '):it.owner?.display_name||'Playlist',position:offset+i};
 if(current)songs.push(row);else if(!lists.some(v=>v.id===row.id))lists.push(row)
 });
 if(current){songOffset+=values.length;moreSongs=!!r.next&&values.length>0}else{playOffset+=values.length;moreLists=!!r.next&&values.length>0;renderLists();status.textContent=lists.length?(studio?'Connected · Open My playlists to choose music.':'Select a playlist below.'):'No playlists found.'}
 renderRows()
 }catch(e){if(ver===requestNo){info.textContent=msg(e);el('sp-more').hidden=false;if(!current){status.textContent=msg(e);el('spotify-more').hidden=false}}}
 finally{if(ver===requestNo)el('sp-more').disabled=el('spotify-more').disabled=false}
}
function openList(item){
 requestNo++;pick=item;songs=[];songOffset=0;moreSongs=false;
 if(!shown)window.openSpotifyDock();
 if(!picker.open)picker.showModal();
 el('sp-title').translate=!item;el('sp-title').textContent=item?.name||'Your playlists';el('sp-search').value='';el('sp-back').hidden=el('sp-playlist-play').hidden=!pick;
 el('sp-more').disabled=el('spotify-more').disabled=false;renderRows();picker.scrollTop=0;
 if(pick||!lists.length)loadPage()
}
el('sp-playlist-play').onclick=()=>{if(pick)command('play',{context_uri:'spotify:playlist:'+pick.id})};
el('sp-close').onclick=()=>picker.close();el('sp-back').onclick=()=>openList(null);
el('sp-search').oninput=renderRows;
el('sp-more').onclick=loadPage;el('spotify-more').onclick=()=>{pick=null;loadPage()};
el('sp-show').onclick=()=>{window.openSpotifyDock();sync()};
el('sp-pick').onclick=()=>{if(pick&&songs.length)picker.showModal();else openList(null)};
window.browseSpotify=el('sp-browse').onclick=()=>openList(null);
const query=new URLSearchParams(sessionStorage.getItem('bm.spotify.callback')||'');
try{
 owner=studio?.owner||(await auth.getUser()).data?.user?.id;
 if(!owner){status.textContent='Sign in to Body Mode to connect Spotify.';return}
 const saved=JSON.parse(sessionStorage.getItem(savedKey)||'null');
 if(query.has('code')||query.has('error')){
 const pending=JSON.parse(sessionStorage.getItem(pendingKey)||'null');
 sessionStorage.removeItem('bm.spotify.callback');
 if(!pending||!pending.state||pending.state!==query.get('state')||pending.owner!==owner||!Number.isFinite(pending.started)||Date.now()<pending.started||Date.now()-pending.started>600000)throw Error('Spotify sign-in expired. Please reconnect.');
 sessionStorage.removeItem(pendingKey);
 if(query.has('error'))throw Error('Spotify authorization was declined. Tap Connect Spotify to try again.');
 if(!query.get('code'))throw Error('Spotify did not return a sign-in code. Please reconnect.');
 const ver=epoch;const sessionData=await exchange({grant_type:'authorization_code',code:query.get('code'),redirect_uri,code_verifier:pending.verifier});
 if(epoch!==ver||sessionData.owner!==owner)return;storeSession(sessionData)
 }else if(saved?.owner===owner&&saved.token)session=saved;
 if(session){
 await authorized();window.spotifyReady(session);connect.hidden=true;disconnect.hidden=el('sp-library').hidden=false;
 el('sp-description').textContent='Connected · Choose a playlist or use Songs in the mini player.';
 status.textContent='Loading playlists…';window.openSpotifyDock();sync();scan();await loadPage()
 if(studio&&session&&location.hash==='#music'){
   history.replaceState(null,'','/');
   if(!document.querySelector('dialog[open]'))await window.openPulse(0)
 }
 }
}catch(e){status.textContent=msg(e)}finally{connect.disabled=false}
})();
