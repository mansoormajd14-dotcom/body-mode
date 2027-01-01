import { copyFile, mkdir, readdir, writeFile } from 'node:fs/promises';
import { extname } from 'node:path';

const assets = new Set(['.html', '.css', '.js', '.png', '.svg', '.webmanifest']);
const root = new URL('./', import.meta.url);
const output = new URL('./public-site/', root);
await mkdir(new URL('./ai-coach/', output), { recursive: true });
for (const entry of await readdir(root, { withFileTypes: true })) {
  if (entry.isFile() && assets.has(extname(entry.name))) {
    await copyFile(new URL(entry.name, root), new URL(entry.name, output));
  }
}
await copyFile(new URL('ai-coach/ai.html', root), new URL('ai-coach/ai.html', output));

const clientId = process.env.BODYMODE_SPOTIFY_CLIENT_ID || "513e5e80a39a4fd9b22b502570d296a5";
if (clientId && !/^[a-f0-9]{32}$/i.test(clientId)) throw new Error("Invalid Spotify Client ID");
await writeFile(new URL("spotify-config.js", output), "window.BodyModeSpotifyClientId = " + JSON.stringify(clientId) + ";window.BodyModeSquadsEnabled = "+(process.env.BODYMODE_PRIVATE_SQUADS==="true")+";\n");

await mkdir(new URL('./demos/', output), {recursive:true});
const clips=(await readdir(new URL('./demos/',root))).filter(n=>/^[0-9]{2}\.mp4$/.test(n));
if(clips.length!==79) throw new Error('Incomplete workout videos');
for(const clip of clips) await copyFile(new URL('demos/'+clip,root),new URL('demos/'+clip,output));
await copyFile(new URL('_headers',root),new URL('_headers',output));

await import('./iphone-build.mjs');

import {freeAccess} from './netlify/lib/access-mode.mjs';
import {readFile} from 'node:fs/promises';
if(freeAccess){
 const tools=await readFile(new URL('./netlify/lib/course-tools.txt',root),'utf8');
 for(const f of ['academy.js','connect.js','iphone-connect.js']){
   const target=new URL(f,output);
   await writeFile(target,"'use strict';window.bodyModeFree=true;\n"+(f==='academy.js'?tools+'\n':'')+await readFile(target,'utf8'));
 }
 for(const [f,route] of Object.entries({'courses.html':'courses','signup.html':'signup','lesson.html':'courses'})){
   await writeFile(new URL(f,output),`<!doctype html><meta charset=utf-8><script>location.replace((navigator.userAgent.includes('BodyModeIOS/')?'/iphone.html':'/')+'#${route}'+(function(){
     const plan=new URLSearchParams(location.search).get('plan');
     return '${route}'==='courses'&&['beginner','pro','premium'].includes(plan)?'/'+plan:'';
   })())</script>`);
 }
}

await mkdir(new URL('vendor/',output),{recursive:true});
for(const file of ['three.js','barcode.js','three-LICENSE.txt','barcode-LICENSE.txt']) await copyFile(new URL('vendor/'+file,root),new URL('vendor/'+file,output));
