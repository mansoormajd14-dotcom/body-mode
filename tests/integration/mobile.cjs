const {JSDOM}=require('jsdom');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const read=file=>fs.readFileSync('public-site/'+file,'utf8');
(async()=>{
for(const native of [false,true]){
 // The first navigation must follow callback storage, even in WKWebView.
 const events=[];
 const context=vm.createContext({
   navigator:{userAgent:native?'BodyModeIOS/1.0':'Mobile'},
   URLSearchParams,
   location:{search:'?code=fixture&state=demo',hash:'',replace:url=>events.push(url)},
   sessionStorage:{setItem:(key,value)=>events.push([key,value])}
 });
 for(const [,script] of read('music.html').matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(script,context);
 assert.deepEqual(events,[['bm.spotify.callback','?code=fixture&state=demo'],native?'/iphone.html#music':'/#music']);
 const file=native?'iphone.html':'index.html';
 const dom=new JSDOM(read(file),{url:'https://bodymode.net/'+file,runScripts:'outside-only'});
 const w=dom.window,doc=w.document;
 const run=code=>vm.runInContext(code,dom.getInternalVMContext());
 Object.assign(w,{supabaseClient:{},bodyModeSocial:{refresh(){}},scrollTo(){},ResizeObserver:class{observe(){}}});
 run(read('academy.js'));
 run(read(native?'iphone-connect.js':'connect.js'));
 run(read('dock.js'));
 for(const tag of doc.scripts)if(!tag.src&&tag.textContent.includes('function drawPage()'))
   run(tag.textContent.replace('boot()','void 0'));
 run('authReady=true;go(8)');
 const el=id=>doc.getElementById(id);
 assert.equal(el('music-hub').hidden,false);
 assert.equal(el('music-account-tools').hidden,true);
 assert.ok(el('music-hub').querySelector('input[type=file]').closest('[hidden]')===null);
 const clickInline=button=>run(button.getAttribute('onclick'));
 const revoked=[];
 w.URL.createObjectURL=f=>'blob:'+f.name;
 w.URL.revokeObjectURL=url=>revoked.push(url);
 w.HTMLMediaElement.prototype.play=async()=>{};
 w.HTMLMediaElement.prototype.pause=()=>{};
 w.HTMLMediaElement.prototype.load=()=>{};
 run("queueFiles([{name:'one'},{name:'two'}])");
 const controls=()=>el('queue').querySelectorAll('button');
 clickInline(controls()[1]);
 assert.equal(el('player').src,'blob:two');
 clickInline(controls()[0]);
 assert.equal(el('player').src,'blob:one');
 clickInline(controls()[2]);
 assert.deepEqual(revoked,['blob:one','blob:two']);
 assert.equal(controls().length,0);
 assert.ok(el('music-dock').hidden);
 run('go(11)');
 assert.equal(doc.querySelector('progress').max,30);
 doc.querySelector('[data-course="1"]').click();
 doc.querySelector('[data-week="2"]').click();
 el('bookmark-lesson').click();
 doc.querySelectorAll('[data-task]').forEach(box=>box.click());
 el('allcourses').click();
 const summary=doc.querySelector('.learning-summary');
 assert.match(summary.textContent,/Take the knowledge check/);
 assert.equal(summary.querySelector('[data-lesson]').dataset.lesson,'2');
 summary.querySelector('details button').click();
 assert.equal(el('bookmark-lesson').getAttribute('aria-pressed'),'true');
 el('bookmark-lesson').click();
 el('allcourses').click();
 assert.equal(doc.querySelector('.learning-summary details'),null);
 for(const route of [15,11,12,8,17,18]){
   run('go('+route+')');
   for(const b of doc.querySelectorAll('[onclick]'))new vm.Script('(function(event){'+b.getAttribute('onclick')+'})');
 }
 for(const [i,name] of ['Beginner','Pro','Premium'].entries()){
   run('go(12)');
   const button=doc.querySelectorAll('.membership-grid button')[i];
   assert.equal(button.textContent,'Open '+name);
   run(button.getAttribute('onclick'));
   assert.ok(el('finish'));
   assert.ok(doc.querySelector('.syllabus').textContent.includes(name));
   run('go(8);member={id:"demo"};render()');
   assert.equal(el('music-account-tools').hidden,false);
   el('music-return').click();
   assert.equal(w.location.hash,'#courses');
   run('member=null');
 }
 w.BMDemo={names:[],html:()=>''};
 w.GymTools={focus:()=>'',alternatives:()=>[]};
 run("member={id:'demo'};access={beginner:true};d=plan().findIndex(Boolean);x=0;state.logs[[d,x,0]]={done:true,reps:9,kg:22.5,day:d};go(1)");
 const estimates=run('workoutRemaining({exercises:[{sets:3,rest:60}]},d)');
 assert.equal(estimates.left,2);
 assert.equal(estimates.minutes,3);
 const interrupted=run('d');
 run('choose((d+1)%7);go(0)');
 clickInline(doc.querySelector('.unfinished-days button'));
 assert.equal(run('d'),interrupted);
 assert.equal(run('page'),1);
 assert.equal(run('x'),0);
 const second=doc.querySelectorAll('#record1 input');
 second[0].value='7';
 second[0].dispatchEvent(new w.Event('input'));
 clickInline(doc.querySelector('.copy-set'));
 assert.equal(second[0].value,'7');
 assert.equal(second[1].value,'22.5');
 assert.equal(run('state.logs[[d,x,1]].done'),undefined);
 run(`db.history=[{date:'2026-12-21',logs:{
   '1,4,0':{name:'Unrelated',done:true,reps:1},
   '2,1,0':{name:plan()[d].exercises[0].name,done:true,reps:4,kg:12},
   '4,3,0':{name:plan()[d].exercises[0].name,done:true,reps:11,kg:24},
   '4,3,1':{name:plan()[d].exercises[0].name,done:false,reps:99}
 }}];state.logs={};render()`);
 assert.equal(doc.querySelectorAll('.last-row').length,1);
 clickInline(doc.querySelector('.last-row button'));
 assert.equal(run('state.logs[[d,x,0]].reps'),11);
 assert.equal(run('state.logs[[d,x,0]].kg'),24);
 assert.equal(run('state.logs[[d,x,0]].done'),undefined);
 let failSave;
 w.supabaseClient.from=()=>({insert(){return this},select(){return this},single:()=>new Promise((_,reject)=>{failSave=reject})});
 const saving=run('toggle(0)');
 run('go(8);go(1)');
 assert.equal(doc.querySelector('#record0 button').disabled,true);
 failSave(Error('Test offline'));
 await saving;
 assert.equal(doc.querySelector('#record0 button').disabled,false);
 assert.equal(run('state.logs[[d,x,0]].done'),undefined);
 run('x=plan()[d].exercises.length-1;render()');
 clickInline(doc.querySelector('.jump-open'));
 assert.equal(run('x'),0);
 run('startRest(60)');
 const deadline=run('until');
 run('choose(d);go(8)');
 assert.equal(run('until'),deadline);
 assert.equal(el('music-rest').hidden,false);
 clickInline(el('music-rest').querySelector('button'));
 assert.equal(run('until'),deadline+15000);
 el('music-return').click();
 assert.equal(w.location.hash,'#workout');
 clickInline(el('skip-rest'));
 assert.equal(run('until'),0);
 assert.equal(el('skip-rest').disabled,true);
 run('go(8)');
 assert.equal(el('music-rest').hidden,true);
 run('member=null;access={}');
 run("window.bodyModeFree=false;courseFromLink('premium');go(11)");
 assert.equal(el('finish'),null);
 dom.window.close();
 console.log(file+' music and course routing OK');
}
})().catch(error=>{console.error(error);process.exit(1)});
