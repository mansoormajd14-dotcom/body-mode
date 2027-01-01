const {JSDOM}=require('jsdom');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const read=file=>fs.readFileSync('public-site/'+file,'utf8');
for(const native of [false,true]){
 const file=native?'iphone.html':'index.html';
 const dom=new JSDOM(read(file),{url:'https://bodymode.net/'+file,runScripts:'outside-only'});
 const w=dom.window,doc=w.document;
 const run=code=>vm.runInContext(code,dom.getInternalVMContext());
 Object.assign(w,{supabaseClient:{},scrollTo(){},ResizeObserver:class{observe(){}}});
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
 run("window.bodyModeFree=false;courseFromLink('premium');academy()");
 assert.equal(el('finish'),null);
 dom.window.close();
 console.log(file+' music and course routing OK');
}
