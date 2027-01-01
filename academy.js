'use strict';
(()=>{
const courses=[
 {id:'beginner',tier:'Beginner',name:'First reps',price:29,focus:'Learn the movements',intro:'Build a routine you can repeat. Practice one movement pattern at a time and learn to log your first week.',weeks:[
 ['Find your starting point','Choose days you can protect even on a busy week. Look at your next session and check that each movement fits the space and equipment you have. A short, repeatable session is a useful starting point.','Open My plan and verify your days and equipment.','Find your first training day and one recovery day.','Which plan is easier to repeat?','An ambitious week with no spare time','A week that fits your actual calendar',1,2],
 ['Squat and hinge','In a squat, let knees bend as hips lower. In a hinge, soften your knees and send your hips back. Try each pattern without weight and use a comfortable range. Stop any movement that causes pain.','Practice five controlled chair squats with a stable chair.','Try five unloaded hinges and note how they feel different.','What starts a hip hinge?','Moving your hips back','Rounding your shoulders',0,10],
 ['Push and pull','For a wall push-up, align your shoulders, hips and ankles. Bend your elbows and move as a unit. For a row, bring elbows toward the ribs without shrugging. Use a manageable resistance and leave a few clean repetitions in reserve.','Practice a wall push-up and a controlled row.','Log one set with the actual number of repetitions.','When should you end a practice set?','Only when you cannot move','When the next repetition would lose control',1,1],
 ['Make the week repeatable','Read your log alongside your calendar. If time was the obstacle, try a shorter session. If the equipment was missing, swap the movement. Keep one fixed cue for your next session, like setting out your shoes the night before.','Review one session and record what helped you finish.','Choose a consistent time for your next session.','What makes a useful review?','One concrete change for next week','Changing every exercise at once',0,3]
 ]},
 {id:'pro',tier:'Pro',name:'Build & progress',price:49,focus:'Train with a logbook',intro:'Use comparable sets, a rep range and your meal log to decide when to add work and when to repeat it.',weeks:[
 ['Choose your reference lifts','Pick one upper and one lower movement you can reproduce with the same equipment. Record the exercise, setup, load and clean reps. A change in range or equipment makes the comparison less reliable.','Choose two movements you can repeat.','Record your setup and the first set for each.','What should stay consistent for comparison?','Setup and range of motion','The music tempo',0,0],
 ['Estimate effort','Reps in reserve means how many more clean repetitions you believe you could have completed. Stop before form changes. Compare the estimate with your next set after a similar rest period.','Finish a set with a few clean reps still available.','Write your estimate in the course notebook.','What counts as a rep in reserve?','A repetition with shortened range','A repetition with the same technique',1,1],
 ['Progress inside a range','With a target of 8–12 reps, first add a controlled rep when you can. When all work sets consistently reach the upper end with the same technique, consider the smallest available weight increase. Restart near the lower end.','Check all sets for one reference lift.','Use the progression check below to pick the next step.','You logged 12, 10 and 9 in an 8–12 range. What next?','Increase weight immediately','Keep the load and develop the later sets',1,3],
 ['Rest with intent','Time your rest from the end of one set until the start of the next. Keep rest similar when comparing sessions. If breathing or setup is still rushed, take longer before restarting.','Use the timer for two consecutive rests.','Compare the first and last sets at a similar effort.','Why record rest?','To compare similar conditions','To make every rest shorter',0,16],
 ['Understand your plate','Measure a familiar meal in grams. Check whether the entry refers to cooked or dry food. Include oils and sauces separately. Compare the result with the package label when you have it.','Calculate a meal with two or more ingredients.','Check the portion and preparation of each ingredient.','Which entry fits cooked rice weighed after boiling?','Dry rice','Cooked rice',1,5],
 ['Review the block','Compare two similar sessions for the same lift. A heavier load is only one sign of progress. More controlled reps or the same work at less effort also count. Identify one variable to keep and one to adjust.','Review your records and weekly sets.','Write a specific decision for your next two sessions.','What makes a useful comparison?','Similar lifts, setup and effort','Total kilograms across unrelated movements',0,3]
 ]},
 {id:'premium',tier:'Premium',name:'Performance lab',price:79,focus:'Manage a training block',intro:'Combine strength practice with skill development, recovery check-ins and a weekly review of your training load.',weeks:[
 ['Set a performance goal','Choose a measurable movement goal with a clear standard, such as controlled push-ups at a fixed incline. Write down the setup and the range you will count. Pick a submaximal baseline that you can safely repeat.','Define one goal and its movement standard.','Record a comfortable baseline in practice history.','Which goal can you retest?','More athletic','Eight smooth repetitions at the same incline',1,19],
 ['Check readiness','Review sleep, perceived energy and soreness before deciding how much to do. One poor night is information, not a score. If the warm-up feels unusually demanding, choose an easier session or rest.','Save a recovery check-in.','Choose a normal, reduced or rest day and record why.','What should an unusually difficult warm-up prompt?','Reassess the session','Add extra sets automatically',0,6],
 ['Build a skill ladder','Start from a stable variation you control. For push-ups, progress from a wall to a sturdy high surface, then a lower one. Keep the same range and alignment. Move down one step only after repeatable clean sets.','Select your current skill variation.','Log only repetitions that meet your standard.','When is a harder variation appropriate?','As soon as you try the easier one','After repeated, controlled practice',1,19],
 ['Distribute the hard work','Look at your full calendar. Identify sessions that stress the same muscles or demand the same grip. Put the priority skill early in a session while you are fresh and separate demanding work when your schedule allows.','Mark the two most demanding sessions in your week.','Check the gap between workouts for the same movement.','Where should a priority technique drill go?','Before fatigue compromises it','After every demanding set',0,0],
 ['Plan meals around training','Choose a familiar meal you tolerate before training. Log its portions and note when you ate. Compare comfort and energy across two sessions before changing the recipe or timing.','Build a meal from the calculator.','Note one food or timing detail to keep constant.','What helps isolate the effect of meal timing?','Changing several ingredients and the time','Repeating the same meal at a different time',1,5],
 ['Read your training load','Volume load is the sum of reps multiplied by external weight for each logged set. It leaves out the effort of unweighted practice. Compare the same lifts and check your skill and recovery logs beside the totals.','Review your external load and completed sets.','Identify a bodyweight activity missing from the kg total.','Does an unweighted push-up add to external kg volume?','No, track its repetitions separately','Yes, it always adds your full weight',0,3],
 ['Practice a lighter week','Keep the movements familiar while reducing demanding work. Use the lighter-session option when appropriate. The aim is to leave the session feeling able to recover, without testing maximum strength.','Review this week’s recovery pattern.','Plan a reduced session and define when you will reassess.','What is the purpose of a lighter period?','Set a record at any cost','Reduce accumulated fatigue',1,6],
 ['Retest and decide','Repeat the baseline with the same setup, range, rest and effort limit. Count only repetitions that meet your original standard. Use the result, your notes and recent recovery to decide whether to repeat the block or move up one variation.','Retest the original variation without going to failure.','Compare with week one and write your next goal.','What keeps a retest meaningful?','The same movement standard','A shorter range to raise the count',0,19]
 ]}
];
courses[0].weeks.push(
["Prepare your space","Walk through a session before starting. Check the floor, bench stability and overhead clearance.","Clear a movement area.","Pick a no-equipment alternative.","What should you check first?","Bench stability","Playlist length",0,10],
["Build a short session","Keep a fallback for busy days. Choose one familiar lower-body move, one push and one pull. Allow time for setup and rest.","Write your three movements.","Time the session including breaks.","What makes a short plan repeatable?","Skipping all breaks","Leaving time to rest",1,16]
);
courses[1].weeks.push(
["Compare two sessions","Compare total clean reps at the same load, range and rest. Mark any equipment change before drawing conclusions.","Record a reference session.","Repeat it with the same setup.","Which comparison is useful?","Same movement and load","Two unrelated machines",0,3],
["Plan a substitution","If a station is busy, match the movement pattern and use a separate record for each variation.","Pair a row with another row.","Log the variant by name.","Which preserves a pulling pattern?","A squat","A supported row",1,10],
["Audit your sets","Separate warm-up work from working sets. Count only sets that match the standard you wrote down.","Label your warm-ups.","Review the final set for consistency.","What belongs in your comparison?","Matched work sets","Every warm-up",0,1],
["Design the next block","Choose one variable to change so you can interpret the result. Keep your other training conditions comparable.","Select reps or load.","Set a review date.","What makes results easier to interpret?","Changing everything","One planned change",1,2]
);
courses[2].weeks.push(
["Map overlapping fatigue","Rows and loaded carries can both tax your grip. Mark shared demands before placing hard sessions on your calendar.","List two overlapping exercises.","Move one to a different day.","What can rows and carries share?","Grip demand","Identical technique",0,2],
["Film a technique check","Use a fixed camera angle and keep other people out of frame. Compare the first and last repetition locally.","Choose one technique cue.","Write what changed across the set.","What helps comparison?","Moving the camera","A fixed angle",1,10],
["Build a travel block","Keep a familiar movement pattern when equipment changes. Track substitutions separately until you return.","Create a minimal equipment session.","Choose a return benchmark.","How should you log a new variation?","Separately","As a personal record on the original lift",0,2],
["Track session density","Compare clean reps per minute for similar work. Include rest in the clock and keep movement quality constant.","Time one repeatable circuit.","Calculate reps divided by minutes.","What belongs in elapsed time?","Only lifting time","Work and rest",1,16],
["Balance competing goals","Pick one priority skill for the block. Practice it while fresh and log secondary skills separately.","Choose a priority.","Mark a maintenance exercise.","Which skill goes first?","The priority skill","A random finisher",0,19],
["Write a performance report","Compare your baseline with your retest under matching conditions. Record one improvement, one limitation and one decision.","Summarize your strongest result.","Write the next experiment.","What supports a fair retest?","New equipment and range","The original standard",1,3]
);
let open=-1,week=0,feedback='';
const get=i=>db.learning?.[courses[i].id]||{};
const done=i=>Object.values(get(i)).filter(v=>v.done).length;
const allowed=i=>window.bodyModeFree||!!(member&&access[courses[i].id]);
function write(k,v){
 if(!allowed(open))return;
 const stats=db.learning??={};const track=stats[courses[open].id]??={};const record=track[week]??={};
 record[k]=v;db.lastCourse=open;save()
}
const benefits=[
 ['Daily habit checklist, water counter and weekly focus','Plan training around your week','Practice squats, hinges, pushes and pulls','Log sets and build a repeatable routine','Review your first month with weekly quizzes'],
 ['Seven-day meal planner and interactive shopping list','Track two lifts against a baseline','Use the rep calculator to decide when to add weight','Adjust rest and effort between sets','Review meal portions and six weeks of progress'],
 ['Two-week habit comparison and personal goal calculator','Set a measurable skill goal and retest it','Compare weekly training volume and recovery','Plan meals around harder sessions','Build a lighter week and choose your next goal']
];
window.courseBenefits=(i,heading=false)=>(heading?'<h4 class=benefit-title>'+courses[i].name+' · '+courses[i].weeks.length+' weeks</h4>':'')+(i?'<p class=accent>Includes '+courses.slice(0,i).map(c=>c.tier).join(' + ')+' · '+courses.slice(0,i+1).reduce((n,c)=>n+c.weeks.length,0)+' total lessons</p>':'')+'<ul class=benefits>'+benefits[i].map(v=>'<li>'+v+'</li>').join('')+'</ul>';
function card(c,i){
 const n=done(i),total=c.weeks.length;
 return `<article class="coursecard level${i}"><div class="courseart"><small>0${i+1} / ${c.tier}</small><svg viewBox="0 0 280 126" aria-hidden="true">${Array.from({length:14},(_,j)=>i===0?'<path d="M'+(5+j*8)+' 130 L'+(100+j*8)+' 12 L'+(200+j*8)+' 130"/>':i===1?'<ellipse cx="146" cy="67" rx="'+(40+j*7)+'" ry="'+(12+j*3)+'" transform="rotate(-24 146 67)"/>':'<path d="M0 '+(60+j*5)+' Q70 '+(-35+j*5)+' 140 '+(56+j*5)+' T300 '+(50+j*5)+'"/>').join('')}</svg></div><div class=coursecopy><small>${total} weeks · ${c.focus}</small><h2>${c.name}</h2><p>${c.intro}</p>${courseBenefits(i)}<div class=bar><div style="width:${100*n/total}%"></div></div><div class=line><span>${n} / ${total} complete</span>${window.bodyModeFree?'<b>Free</b>':'<b>₪'+c.price+' / mo</b>'}</div><button class="${allowed(i)?'primary':'outline'}" data-course=${i}>${allowed(i)?n===total?'Review':n?'Continue':'Start course':'View syllabus'} →</button></div></article>`
}
function workbench(i){
 if(i===0){
 const daysList=plan().map((a,idx)=>a?days[idx].slice(0,3)+' · '+title(a):'').filter(Boolean);
 return panel('Your practice week','<p>'+daysList.join(' &nbsp; / &nbsp; ')+'</p>'+tools(0,10))
 }
 if(i===1)return panel('Progression check','<p>Enter your clean reps for every set of one exercise. Use the target from your workout.</p><div class=fields><label>Target range<select id=range><option>8–12</option><option>4–6</option><option>10–15</option><option>12–15</option></select></label><label>Reps by set<input id=repslist placeholder="12, 11, 10" maxlength=60></label></div><button class=outline id=checkreps>Check next step</button><p id=decision role=status></p>');
 const logged=Object.values(state.logs).filter(l=>l.done),sessions=new Set(logged.map(l=>l.day)),checks=Object.entries(db.recovery||{}).filter(([date])=>date>=monday()&&date<=today());
 return panel('Your week so far',row('Days with logged sets',sessions.size+' / '+p.days)+row('Completed sets',logged.length)+row('External volume',Math.round(logged.reduce((n,l)=>n+Number(l.reps||0)*Number(l.kg||0),0))+' kg')+row('Recovery check-ins',checks.length)+row('Skill sessions',(db.skills||[]).filter(l=>l.date>=monday()).length)+tools(3,6,19))
}
function selectLevel(i){
 open=i;
 week=i<0?0:Math.max(0,courses[i].weeks.findIndex((v,j)=>!get(i)[j]?.done));
 feedback='';
}
window.chooseCourse=i=>{
 if(!Number.isInteger(i)||!courses[i])return;
 selectLevel(i);
 go(11);
};
window.courseFromLink=plan=>selectLevel(courses.findIndex(c=>c.id===plan));
function learningSummary(){
 const lessons=[];
 courses.forEach((course,i)=>{
  if(!allowed(i))return;
  course.weeks.forEach(([title],j)=>{
   const r=get(i)[j]||{};
   const steps=Number(!!r[2])+Number(!!r[3])+Number(!!r.passed);
   lessons.push({i,j,r,steps,label:course.tier+' · Week '+(j+1)+' · '+title})
  })
 });
 if(!lessons.length)return '';
 const pending=lessons.filter(item=>!item.r.done);
 const saved=lessons.filter(item=>item.r.bookmarked);
 const next=pending.find(x=>x.i===db.lastCourse&&x.steps)
  ||pending.find(x=>x.steps)||pending.find(x=>x.i===db.lastCourse)||pending[0];
 const link=item=>`<button class="outline lesson-jump" data-level="${item.i}" data-lesson="${item.j}">${item.label} →</button>`;
 const count=lessons.length-pending.length;
 let hint='All weeks complete. Revisit any lesson below.';
 if(next){
  const left=2-Number(!!next.r[2])-Number(!!next.r[3]);
  hint=left===2&&!next.steps?'Start with the two practice tasks.':left?left+' practice task'+(left===1?'':'s')+' left.':!next.r.passed?'Practice complete. Take the knowledge check.':'All tasks passed. Mark this week complete.';
 }
 return '<section class="panel learning-summary"><small>'+count+' of '+lessons.length+' weeks complete</small><progress aria-label="Course progress" max="'+lessons.length+'" value="'+count+'"></progress><h3>'+(next?'Your next step':'Course review')+'</h3><p>'+hint+'</p>'+(next?link(next):'')+
 (saved.length?'<details><summary>Saved lessons ('+saved.length+')</summary>'+saved.map(link).join('')+'</details>':'')+'</section>'
}
function showLesson(i,j){
 if(!allowed(i)||!courses[i]?.weeks[j])return;
 open=i;week=j;feedback='';renderCourses();
 document.getElementById('bookmark-lesson')?.scrollIntoView?.({block:'center'})
}
function renderCourses(){
 if(open<0){
 main.innerHTML=lead('Courses','Choose a path. Each week combines a short lesson, a practical task and a knowledge check.')+learningSummary()+'<div class=coursegrid>'+courses.map(card).join('')+'</div><p class=banner>Course progress and personal notes stay in this browser. '+(window.bodyModeFree?'All levels are free. Sign in to use connected tracking.':'Your current membership determines access.')+'</p>'+tools(12,3);
 main.querySelectorAll('[data-lesson]').forEach(b=>b.onclick=()=>showLesson(+b.dataset.level,+b.dataset.lesson));
 main.querySelectorAll('[data-course]').forEach(b=>b.onclick=()=>{window.chooseCourse(+b.dataset.course)});return
 }
 const c=courses[open],available=allowed(open),lesson=c.weeks[week],record=get(open)[week]||{};
 main.innerHTML='<div class="line lead"><h2>'+c.name+'</h2><button id=allcourses class=outline>All courses</button></div><details class="panel course-benefits"><summary>What you’ll learn</summary>'+courseBenefits(open)+'</details><div class=lesson-grid><section class="panel syllabus"><small>'+c.tier+' · '+done(open)+' / '+c.weeks.length+'</small>'+c.weeks.map(([title],i)=>`<button class="${week===i?'current':''}" data-week=${i}><span>${get(open)[i]?.done?'✓':String(i+1).padStart(2,'0')}</span>${title}</button>`).join('')+'</section><div>'+(available?panel(lesson[0],`<small>Week ${week+1} · ${c.focus}</small><div class=tools><button class=outline id=bookmark-lesson aria-pressed="${!!record.bookmarked}">${record.bookmarked?"★ Saved":"☆ Save lesson"}</button></div><p>${lesson[1]}</p><h3>Practice</h3>${[2,3].map(i=>`<label class=check><input type=checkbox data-task=${i} ${record[i]?'checked':''}>${lesson[i]}</label>`).join('')}<div class=tools>${btn(lesson[8],names[lesson[8]]+' ↗','link')}</div><h3>${lesson[4]}</h3>${[5,6].map((j,i)=>`<button class="answer ${record.passed&&i===lesson[7]?'right':''}" data-answer=${i}>${lesson[j]}</button>`).join('')}<p role=status id=feedback>${feedback||(record.passed?'Knowledge check passed.':'')}</p><label>My notes<textarea rows=3 maxlength=1200 id=reflection placeholder="What would you repeat or change?">${esc(record.note||'')}</textarea></label><div class="line space"><button id=finish class=primary>${record.done?'Next →':'Complete week ✓'}</button></div>`)+(member?courses.slice(0,open+1).map((_,idx)=>workbench(idx)).join(''):panel('Training tools','Sign in for free to use the tools with your own training data.'+tools(17))):panel(lesson[0],'<p>'+c.intro+'</p><p>'+c.tier+' access is required for lessons and progress tracking.</p>'+btn(member?12:17,member?'Membership':'Sign in','primary')))+'</div></div>';
 if(open>0){
 const back=document.getElementById('allcourses');
 courses.slice(0,open).forEach((course,i)=>{
 const button=document.createElement('button');button.className='outline';button.textContent='Review '+course.tier;
 button.onclick=()=>{open=i;week=0;feedback='';renderCourses()};back.before(button)
 })
 }
 document.getElementById('allcourses').onclick=()=>{open=-1;renderCourses();scrollTo(0,0)};
 main.querySelectorAll('[data-week]').forEach(b=>b.onclick=()=>{if(available)showLesson(open,+b.dataset.week);else{week=+b.dataset.week;feedback='';renderCourses()}});
 if(!available)return;
 const bookmark=document.getElementById('bookmark-lesson');
 bookmark.onclick=()=>{
  const saved=bookmark.getAttribute('aria-pressed')!=='true';
  write('bookmarked',saved);
  bookmark.setAttribute('aria-pressed',String(saved));
  bookmark.textContent=saved?'★ Saved':'☆ Save lesson'
 };
 if(window.bodyModeFree){
  const root=document.createElement('details');root.className='panel';
  const summary=document.createElement('summary');
  summary.textContent=(document.documentElement.lang==='ar'?'أدوات المستوى':'Level tools')+' · '+['Habits + water','Habits + meal planner + shopping','All tools + trends + goals'][open];
  root.append(summary);main.querySelector('.lesson-grid').before(root);
  window.mountCourseTools(root,open)
 }
 main.querySelectorAll('[data-task]').forEach(b=>b.onchange=()=>{write(b.dataset.task,b.checked);if(!b.checked)write('done',false)});
 main.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{const correct=+b.dataset.answer===lesson[7];if(correct)write('passed',true);feedback=correct?'Correct. Apply this in your next session.':'Try again. Review the lesson above.';renderCourses()});
 document.getElementById('reflection').oninput=e=>write('note',e.target.value);
 document.getElementById('finish').onclick=()=>{const r=get(open)[week]||{};if(!r[2]||!r[3]||!r.passed){toast('Finish both tasks and pass the knowledge check.');return}write('done',true);feedback='';if(++week>=c.weeks.length){toast(done(open)===c.weeks.length?'Course complete.':'Week saved.');open=-1}renderCourses();scrollTo(0,0)};
 if(member&&open>=1)document.getElementById('checkreps').onclick=()=>{
 const raw=document.getElementById('repslist').value.trim(),values=raw.split(/[,،\s]+/).map(Number),[lo,hi]=document.getElementById('range').value.split('–').map(Number);
 document.getElementById('decision').textContent=!values.every(n=>Number.isInteger(n)&&n>0&&n<500)?'Enter one positive number per set.':Math.min(...values)>=hi?'All sets reached the top. If this is repeatable with good form, consider the smallest available increase.':Math.min(...values)<lo?'A set fell below the range. Check rest and technique before adding weight.':'Keep the load and add a clean rep when ready.'
 }
}
window.academy=renderCourses;
window.courseResume=()=>{
 const i=db.lastCourse;if(i==null||!courses[i]||!allowed(i))return;
 const c=courses[i],b=document.createElement('button');b.className='course-resume';b.textContent=c.name+' · '+done(i)+' / '+c.weeks.length+' weeks  →';b.onclick=()=>{window.chooseCourse(i)};main.querySelector('.hero')?.after(b)
}
})();
