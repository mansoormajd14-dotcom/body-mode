(()=>{
'use strict';
const languages={en:'English',ar:'العربية',he:'עברית',es:'Español',fr:'Français',de:'Deutsch',tr:'Türkçe',pt:'Português',ru:'Русский',it:'Italiano'};
const root=document.documentElement,dict=window.BMLocales;
const read=k=>{try{return localStorage.getItem(k)}catch{}},write=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
let lang=read('bodymode_language');if(!Object.hasOwn(languages,lang))lang='en';
const bar=document.createElement('div');bar.className='preferences';bar.translate=false;
bar.innerHTML='<label class="locale-switch"><svg width="16" height="16" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg><b></b><select id="site-language"></select></label><button type="button" id="motion-toggle"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 7h11M6 12h12M3 17h9M17 4l4 3-4 3"/></svg></button>';
const nav=document.querySelector('header nav');if(nav)nav.append(bar);else document.querySelector('main').prepend(bar);
const picker=bar.querySelector('select'),motion=bar.querySelector('button');
for(const [v,label] of Object.entries(languages))picker.add(new Option(label,v));
const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const originals=new WeakMap(),attrs=new WeakMap();
const skip='script,style,noscript,svg,textarea,[translate=no],.bubble.me,.coach-reply,#sp-artist,#sp-rows,#sp-devices,#spotify-playlists,#saved-music span,#queue .entry,#food-mic,select[name=language],#voice-language,#results .cue,#reflection';
const word=s=>Object.hasOwn(dict[lang]||{},s)?dict[lang][s]:s;
function translate(raw){
 if(lang==='en'||!raw||!/[a-zA-Z]{2}/.test(raw))return raw;
 const s=raw.trim().replace(/\s+/g,' ');
 if(!s||/https?:|@/.test(s)||['BODY','MODE','Body Mode','BODY MODE','Spotify','Spotify Connect','Spotify Premium','USDA FoodData Central','kcal','kg','PayPal'].includes(s))return raw;
 const t=s.match(/^([♫←✓• ]*)(.*?)([ ↗→›⇄✓☰◷,]*)$/u);
 const a=t[1],b=t[3],v=t[2];let x=v,m;
 const idx=days.findIndex(d=>v===d||v===d.slice(0,3));
 if(Object.hasOwn(dict[lang]||{},v))x=word(v);
 else if(idx>=0)x=new Intl.DateTimeFormat(lang,{weekday:v.length===3?'short':'long'}).format(new Date(2024,0,1+idx));
 else if((m=v.match(/^(Upper|Lower|Full body|Push|Pull|Legs|Chest & back|Shoulders & arms) ([A-Z])$/)))x=word(m[1])+' '+m[2];
 else if((m=v.match(/^(\d+) of (\d+) (sets complete|sets done)$/)))x=m[1]+' / '+m[2]+' '+word(m[3]); 
 else if(v.endsWith(' / mo'))x=v.slice(0,-2)+word('month');
 else if(v==='6–8 hours'&&word(v)!==v)x=word(v);
 else if(v.startsWith('Swap for '))x=word('Swap for')+' '+word(v.slice(9));
 else if(/^[^·]+ · [ء-ي ]+$/.test(v))x=word(v.split(' · ')[0]);
 else if(v.includes(' · '))x=v.split(' · ').map(translate).join(' · ');
 else if(v.includes(' / ')&&!/^Upper \/ Lower|Push \/ Pull \/ Legs/.test(v))x=v.split(' / ').map(translate).join(' / ');
 else if((m=v.match(/^([0-9–.]+(?: × [0-9–.]+)?) (.+)$/)))x=m[1]+' '+word(m[2]);
 else if((m=v.match(/^(Week of|Exercise|Week|Day|Set) (\d[\d-]*)$/)))x=word(m[1])+' '+m[2];

 else if((m=v.match(/^(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday), [A-Za-z]+ \d+$/)))x=new Intl.DateTimeFormat(lang,{weekday:'long',month:'long',day:'numeric'}).format(new Date());
 else if(v.startsWith('Welcome back'))x=word('Welcome back')+v.slice(12);
 else if(v.startsWith('· '))x='· '+translate(v.slice(2));
 else if(v.endsWith(' ·'))x=translate(v.slice(0,-2))+' ·';
 else if(v.startsWith('/ '))x='/ '+translate(v.slice(2));
 else if(v.startsWith('₪')&&v.endsWith(' / mo'))x=v.split(' ')[0]+' / '+word('month');
 else x=word(v);
 return raw.replace(raw.trim(),a+x+b);
}
window.bmText=translate;window.uiLanguage=()=>lang;
function textNode(n){
 if(!n.parentElement||n.parentElement.closest(skip))return;
 const entry=originals.get(n),input=entry&&entry.last===n.data?entry.src:n.data;
 if(!input.trim())return;
 if(n.parentElement.id==='device-track'&&input!=='Choose a song')return;
 const output=translate(input);
 if(n.parentElement.tagName==='OPTION'&&!n.parentElement.hasAttribute('value'))n.parentElement.value=input;
 if(n.data!==output)n.data=output;
 originals.set(n,{src:input,last:output});
}
function labels(el){
 if(el.closest(skip))return;
 const memo=attrs.get(el)||{};
 for(const k of ['placeholder','aria-label','title']){
 const value=el.getAttribute(k);if(!value)continue;
 const src=memo[k]?.last===value?memo[k].src:value,last=translate(src);
 if(last!==value)el.setAttribute(k,last);memo[k]={src,last}
 }
 attrs.set(el,memo)
}
function decorate(el){
 if(!el.matches('input[type=password]')||el.closest('.password-wrap'))return;
 const holder=document.createElement('span'),b=document.createElement('button');
 holder.className='password-wrap';el.before(holder);holder.append(el,b);
 b.type='button';b.setAttribute('aria-label','Show password');b.setAttribute('aria-pressed','false');
 b.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/><path class="eye-line" d="m3 3 18 18"/></svg>';
 b.onclick=()=>{const show=el.type==='password';el.type=show?'text':'password';b.setAttribute('aria-label',show?'Hide password':'Show password');b.setAttribute('aria-pressed',String(show))};
}
function walk(el){
 if(el.nodeType===3)return textNode(el);
 if(el.nodeType!==1||el.closest(skip))return;
 decorate(el);el.querySelectorAll('input[type=password]').forEach(decorate);
 const tree=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
 while(tree.nextNode())textNode(tree.currentNode);
 labels(el);el.querySelectorAll('[placeholder],[aria-label],[title]').forEach(labels);
}
const observer=new MutationObserver(records=>{
 for(const r of records){
 if(r.type==='attributes')labels(r.target);
 else if(r.type==='characterData')textNode(r.target);
 else r.addedNodes.forEach(walk)
 }
});
function set(code){
 if(!Object.hasOwn(languages,code))return;
 lang=code;root.lang=code;root.dir=['ar','he'].includes(code)?'rtl':'ltr';
 picker.value=code;bar.querySelector('b').textContent=code.toUpperCase();
 picker.title=picker.ariaLabel=word('Language');motion.title=motion.ariaLabel=word('Reduce motion');
 write('bodymode_language',code);document.dispatchEvent(new Event('bm-language'));
 if(document.querySelector('#results')&&typeof library==='function')library();
 walk(document.body);
 if(typeof names!=='undefined'&&typeof page==='number')document.title=translate(names[page])+' | Body Mode';
 else if(document.getElementById('mic-copy'))document.title=word('Speak your meal')+' | Body Mode'
}
window.changeLanguage=set;
picker.onchange=()=>set(picker.value);
function setMotion(on){root.classList.toggle('quiet',on);motion.setAttribute('aria-pressed',String(on))}
setMotion(read('bm.reduce')==='yes');
motion.onclick=()=>{const on=!root.classList.contains('quiet');setMotion(on);write('bm.reduce',on?'yes':'no')};
set(lang);
observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['placeholder','aria-label','title']});
document.addEventListener('click',e=>{
 const b=e.target.closest('button.primary,button.day,button.tile,button.answer');
 if(!b||root.classList.contains('quiet')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const box=b.getBoundingClientRect(),dot=document.createElement('i');
 dot.className='bm-pulse';dot.style.left=(e.detail?e.clientX:box.left+box.width/2)+'px';dot.style.top=(e.detail?e.clientY:box.top+box.height/2)+'px';
 document.body.append(dot);setTimeout(()=>dot.remove(),520)
},true)
})();
