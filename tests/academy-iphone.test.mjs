import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source=readFileSync(new URL('../academy.js',import.meta.url),'utf8');
function cards(pathname,userAgent) {
  const ctx={
    location:{pathname},navigator:{userAgent},main:{querySelectorAll:()=>[]},
    lead:()=>'',tools:()=>'',db:{},member:{id:'fixture'},access:{beginner:true}
  };
  ctx.window=ctx;
  runInNewContext(source,ctx);
  ctx.academy();
  return ctx.main.innerHTML;
}

for(const [path,agent,isApp] of [
  ['/iphone.html','Safari',true],
  ['/iphone','Safari',true],
  ['/iphone/','Safari',true],
  ['/','Mobile BodyModeIOS/1.0',true],
  ['/','Safari',false],
  ['/index.html','Mozilla/5.0 (iPhone)',false]
]) test('course pricing and access on '+path+' with '+agent,()=>{
  const html=cards(path,agent);
  if(isApp) assert.doesNotMatch(html,/₪|\/ mo/);
  else for(const price of [29,49,79]) assert.ok(html.includes('₪'+price+' / mo'));
  assert.equal(html.match(/Start course/g)?.length,1);
  assert.equal(html.match(/View syllabus/g)?.length,2);
  assert.match(html,/class="primary" data-course=0/);
});
