import {readFile, writeFile, readdir} from 'node:fs/promises';
import {Script} from 'node:vm';
import assert from 'node:assert/strict';
const out = new URL('./public-site/',import.meta.url);
const read = name => readFile(new URL(name,out),'utf8');
const write = (name,text) => writeFile(new URL(name,out),text);
function cut(text,start,end,sub='') {
  const a=text.indexOf(start), b=text.indexOf(end,a+start.length);
  assert(a>=0 && b>a,'Unexpected portal layout at '+start);
  return text.slice(0,a)+sub+text.slice(b);
}
let page=await read('index.html'), client=await readFile(new URL('./netlify/lib/iphone-client.txt',import.meta.url),'utf8');
// Generate separate files so the iPhone never needs to initialize a provider or fetch a social feed.
page = cut(page,'<button id=music-shortcut','<div class=local>');
page = cut(page,'<section id="music-hub"','<div id="toast"','</div></div>');
page = cut(page,'<script src="/spotify-config.js">','<script>');
page = cut(page,'  // Short, unmodified CC BY clips','  // The detailed entries','  function openVideoFor(){ return null }\n');
page = cut(page,' const musicVisible='," document.body.classList.toggle('guest'",' main.hidden=false;\n');
page = cut(page,' if(musicVisible)', ' if(connectedView())');
page = cut(page," if(k!=='spotify')",'function startRest('," return run(f.querySelector('button.primary'),()=>onlineForm(k,v,f));\n})\n");
page=page.replace('<script defer src="/pwa.js"></script>','')
  .replace('/connect.js','/iphone-connect.js')
  .replace('if(i===8&&page!==8)window.lastMusicPage=page;','if(i===8||i===9)i=15;')
  .replace('function render(){',"function render(){\n if(page===8||page===9){page=15;history.replaceState({},'','#home')}")
  .replace("['Connect',7,8,9]","['Connect',7]")
  .replace("main.hidden?document.querySelector('#music-hub'):main","main")
  .replace("ids.map(i=>btn(i,names[i]", "ids.filter(i=>i!==8&&i!==9).map(i=>btn(i,names[i]")
  .replace('tools(7,8,9,10,16,19)','tools(7,10,16,19)').replace('tools(0,7,8,11)','tools(0,7,11)')
  .replace('tools(12,9,20)','tools(12,20)').replace('tools(8,0)','tools(0)')
  .replace("'Music','Community'", "'Home','Home'")
  .replace('tools(12,20)',"tools(12,20)+'<p><a href=/iphone-notices.html>Sources and licenses</a></p>'")
  .replace('<meta charset=utf-8>',`<meta charset=utf-8><meta http-equiv="Content-Security-Policy" content="media-src 'self'; frame-src 'none'; object-src 'none'; connect-src 'self' https://fwqrmzzxfucamfiznqvp.supabase.co wss://fwqrmzzxfucamfiznqvp.supabase.co; script-src 'self' 'unsafe-inline'">`);
client=cut(client," if(k==='post'||k.startsWith('reply-'))"," if(k==='password')");
client=cut(client,'async function refreshFeed()', 'function paymentPage()');
client=client.replace(" if(page===9){main.innerHTML=feed();refreshFeed();return true}",'')
 .replaceAll("sessionStorage.removeItem('bodymode.spotify.session');",'')
 .replace('tools(13,12,8)','tools(13,12)')
 .replaceAll("location.replace('/#login')","location.replace('/iphone.html#login')")
 .replaceAll("location.replace('/')","location.replace('/iphone.html')")

 .replaceAll("'/#","'/iphone.html#");
assert(!/community_posts|community_comments|spotify\.com|\.webm\b|<iframe|<audio|\/dock\.js|\/spotify-|refreshFeed\(|go\([89]\)/i.test(page+client));
assert(page.includes('BMDemo.html') && page.includes('/iphone-connect.js'));
new Script(client);
for(const [,js] of page.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Script(js);
// This gate runs for every iPhone-app session, including existing TestFlight installs.
// Web browsers retain the regular portal and its integrations.
const gate=`<script>if(navigator.userAgent.includes('BodyModeIOS/')){location.replace('/iphone.html'+location.search+location.hash)}</script>`;
for(const f of await readdir(out)){
  if(!f.endsWith('.html')||['privacy.html','support.html','iphone.html','iphone-notices.html'].includes(f))continue;
  const source=await read(f);
  await write(f,source.replace(/^(\s*<!doctype html>)?/i,m=>m+gate));
}
await write('iphone.html',page);
await write('iphone-connect.js',client);

