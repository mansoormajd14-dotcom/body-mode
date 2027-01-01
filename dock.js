(()=>{
const el=id=>document.getElementById(id),dock=el('music-dock'),frame=el('spotify-player'),local=el('player'),status=el('spotify-status'),device=el('device-player'),deviceInfo=el('device-status'),open=el('spotify-open'),expand=el('expand-music');
let session=null,mode='off',poll=null,selection='',profileRequest=0;
window.lastMusicPage=Number(sessionStorage.getItem('bm.music.return'))||0;
function shortcut(v){
 const a=document.createElement('a');a.href='spotify:'+v.type+':'+v.id;a.textContent='Desktop ↗';
 const b=document.createElement('a');b.href=v.url;b.target='_blank';b.rel='noopener noreferrer';b.textContent='Web ↗';
 return navigator.userAgent.includes('BodyModeIOS/')?[b]:[a,b]
}
const setHeight=()=>document.body.style.setProperty('--player-height',(dock.offsetHeight+26)+'px');
new ResizeObserver(setHeight).observe(dock);
function compact(){frame.height='80';expand.textContent='Expand'}
const mini=el('mini-size');
let compactMode=false;
try{compactMode=localStorage.getItem('bm.compact')==='yes'}catch{}
function fitPlayer(){
 const small=mode==='device'&&compactMode;
 dock.classList.toggle('compact-player',small);mini.hidden=mode!=='device';
 mini.setAttribute('aria-pressed',String(small));mini.textContent=small?'⌃':'⌄';
 mini.setAttribute('aria-label',small?'Expand player':'Compact player');setHeight()
}
mini.onclick=()=>{compactMode=!compactMode;try{localStorage.setItem('bm.compact',compactMode?'yes':'no')}catch{}fitPlayer()};
window.musicMode=next=>{
 if(next!=='local'){local.pause();local.hidden=true}
 if(next!=='embed'){frame.removeAttribute('src');selection='';compact()}
 clearInterval(poll);
 mode=next;dock.hidden=next==='off';device.hidden=next!=='device';frame.hidden=next!=='embed';open.hidden=next!=='embed';expand.hidden=next!=='embed';
 document.body.classList.toggle('listening',!dock.hidden);
 fitPlayer();window.onDockMode?.(next)
 setHeight()
};
el('music-close').onclick=()=>window.musicMode('off');
expand.onclick=()=>{if(frame.height==='80'){frame.height='352';expand.textContent='Minimize'}else compact()};
el('music-return').onclick=()=>{compact();
 const previous=window.lastMusicPage;
 go(Number.isInteger(previous)&&previous>=0&&previous<routes.length&&previous!==8?previous:4)};
function parse(raw){
 let url;try{url=new URL(raw.trim())}catch{return null}
 if(url.origin!=='https://open.spotify.com')return null;
 const path=url.pathname.replace(/^\/intl-[a-z-]+\//i,'/').replace(/^\/embed\//,'/');
 const m=path.match(/^\/(track|album|playlist|user)\/([a-zA-Z0-9_.-]+)\/?$/);
 if(!m||m[2]==='.'||m[2]==='..'||(m[1]!=='user'&&m[2].length!==22))return null;
 return {type:m[1],id:m[2],url:'https://open.spotify.com/'+m[1]+'/'+m[2]}
}
function action(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;return b}
function remember(v){
 if(!member)return;
 db.spotify=[v.url,...(db.spotify||[]).filter(q=>q!==v.url)].slice(0,12);save();window.refreshMusic()
}
window.refreshMusic=()=>{
 window.updateSpotifyLists?.();
 const saved=el('saved-music');saved.replaceChildren();
 for(const value of db.spotify||[]){
 const v=parse(value);if(!v)continue;
 const line=document.createElement('div');line.className='entry';
 const label=document.createElement('span');label.textContent=db.musicNames?.[v.url]||(v.type==='user'?'Profile · '+v.id:v.type+' · '+v.id.slice(0,7)+'…');
 line.append(label,...shortcut(v));if(v.type!=='user')line.append(action('Preview',()=>load(v)));
 if(session&&v.type!=='user')window.addDeviceChoice(line,v.type,v.id);
 line.append(action('Remove',()=>{if(db.musicNames)delete db.musicNames[value];db.spotify=db.spotify.filter(q=>q!==value);save();window.refreshMusic()}));saved.append(line)
 }
};
function load(v){
 const result=el('profile-result');result.replaceChildren();profileRequest++;
 if(!v){status.textContent='Use an open.spotify.com profile, playlist, album or track link.';return}
 remember(v);
 if(v.type==='user'){
 const link=document.createElement('a');link.href=v.url;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Open Spotify profile ↗';
 result.append(link);status.textContent='A profile link identifies an account. Connect Spotify below to authorize your library, or open the profile and copy a playlist link.';
 if(session)window.browseSpotify?.();
 else result.append(...shortcut(v));
 return
 }
 window.musicMode('embed');
 if(selection!==v.url){selection=v.url;frame.src='https://open.spotify.com/embed/'+v.type+'/'+v.id+'?theme=0'}
 open.href=v.url;status.textContent='Press Play in the bottom player. Expand it to pick a track. Spotify may limit embedded playback to previews.';
 if(session)window.addDeviceChoice(result,v.type,v.id)
}
el('spotify-form').onsubmit=e=>{
 e.preventDefault();const v=parse(el('spotify-url').value);if(!v)return load(null);
 const name=el('shortcut-name').value.trim();if(name)(db.musicNames??={})[v.url]=name;
 remember(v);el('spotify-form').reset();el('profile-result').replaceChildren();status.textContent='Saved. Use Songs for playlists or Play for full tracks when connected.';
 if(v.type==='user'&&session)window.browseSpotify?.()
};
el('spotify-default').onclick=()=>load(parse('https://open.spotify.com/playlist/37i9dQZF1DX76Wlfdnj7AP'));
window.openSpotifyDock=()=>window.musicMode('device');
window.spotifyReady=s=>{
 session=s;
 if(!s){if(mode==='device')window.musicMode('off');el('profile-result').replaceChildren();profileRequest++}
 window.refreshMusic()
};
})()
