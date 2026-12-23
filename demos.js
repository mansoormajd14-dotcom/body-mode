(()=>{
const names=["Bench Press", "Dumbbell Bench Press", "Chest Press", "Push-ups", "Incline Dumbbell Press", "Incline Bench Press", "Incline Chest Press", "Incline Push-ups", "Lat Pulldown", "Assisted Pull-up", "Pull-up", "Band Pulldown", "Seated Row", "Chest Supported Row", "One Arm Dumbbell Row", "Backpack Row", "Squat / Leg Press", "Leg Press", "Goblet Squat", "Bodyweight Squat", "Romanian Deadlift", "Dumbbell Romanian Deadlift", "Backpack Romanian Deadlift", "Leg Curl", "Seated Leg Curl", "Sliding Leg Curl", "Leg Extension", "Single Leg Extension", "Wall Sit", "Calf Raise", "Standing Calf Raise", "Seated Calf Raise", "Shoulder Press", "Dumbbell Shoulder Press", "Machine Shoulder Press", "Pike Push-ups", "Lateral Raise", "Cable Lateral Raise", "Water Bottle Lateral Raise", "Rear Delt Fly", "Reverse Pec Deck", "Bent-over Reverse Fly", "Biceps Curl", "Hammer Curl", "Cable Curl", "Backpack Curl", "Triceps Pushdown", "Overhead Triceps Extension", "Close-grip Push-ups", "Plank", "Hip Thrust", "Reverse Lunge", "Dead Bug", "Bird Dog", "Cable Fly", "Machine Chest Press", "Face Pull", "Reverse Fly", "Push-up", "Pause Push-up", "Prone Pulldown", "Self-resisted Row", "Pike Push-up", "Wall Slide", "Self-resisted Biceps Curl", "Self-resisted Hammer Curl", "Wall Triceps Extension", "Self-resisted Triceps Extension", "Split Squat", "Glute Bridge", "Bodyweight Good Morning", "Bridge Walkout", "Bent-knee Calf Raise", "Wall Push-up", "Wide Push-up", "Prone W Raise", "Reverse Snow Angel", "Dip", "Self-resisted Reverse Curl"],cues={"Bench Press": "Plant your feet and lower the bar to mid-chest before pressing up.", "Incline Dumbbell Press": "Keep your shoulder blades back and press above your upper chest.", "Seated Row": "Sit tall and pull the handle toward your ribs without rocking.", "Lat Pulldown": "Drive your elbows down and bring the bar toward your upper chest.", "Shoulder Press": "Keep ribs down and press vertically without arching.", "Lateral Raise": "Lead with the elbows and stop at shoulder height.", "Biceps Curl": "Keep elbows at your sides and lower slowly.", "Hammer Curl": "Keep palms facing inward and avoid swinging.", "Triceps Pushdown": "Pin elbows to your sides and straighten your arms.", "Overhead Triceps Extension": "Keep elbows close and lower the weight behind your head.", "Leg Press": "Keep hips against the pad and knees tracking over toes.", "Goblet Squat": "Hold the weight at your chest and sit between your hips.", "Romanian Deadlift": "Push hips back with soft knees and keep the weights close.", "Hip Thrust": "Brace against a bench and lift hips until your torso is level.", "Leg Curl": "Keep hips still and curl heels toward your seat.", "Reverse Lunge": "Step back and push through the front foot. Switch sides.", "Standing Calf Raise": "Rise onto your toes, pause and lower fully.", "Seated Calf Raise": "Keep knees bent and lift heels through a comfortable range.", "Dead Bug": "Keep your back against the floor and extend opposite limbs. Alternate sides.", "Bird Dog": "From all fours reach opposite limbs out without twisting. Alternate sides.", "Cable Fly": "Keep elbows soft and bring hands together at chest level.", "Machine Chest Press": "Set handles at chest height and press without shrugging.", "Face Pull": "Pull the rope toward your brow and separate your hands.", "Reverse Fly": "Keep elbows soft and open your arms without shrugging.", "Push-up": "Keep your body straight and lower your chest between your hands. Use knees if needed.", "Pause Push-up": "Pause just above the floor for one second, then press up.", "Prone Pulldown": "Lie face down, reach overhead and draw elbows toward your ribs.", "Self-resisted Row": "Resist one wrist with your other hand as you pull toward your hip. Switch sides.", "Pike Push-up": "Raise hips and bend elbows to lower your head between your hands.", "Wall Slide": "Keep forearms on the wall and slide upward without flaring ribs.", "Self-resisted Biceps Curl": "Press down with the opposite hand as you curl palm up. Switch sides.", "Self-resisted Hammer Curl": "Keep thumb up and resist the wrist with your other hand. Switch sides.", "Wall Triceps Extension": "Place hands on a wall, bend elbows toward it and press away.", "Self-resisted Triceps Extension": "Hold one elbow still and resist straightening it with your other hand. Switch sides.", "Bodyweight Squat": "Sit between your hips and push through the whole foot.", "Split Squat": "Stagger feet and lower the back knee vertically. Switch sides.", "Glute Bridge": "Lie on your back and lift your hips without arching.", "Bodyweight Good Morning": "Soften knees and push hips back with a long spine.", "Bridge Walkout": "From a bridge take short heel steps out and back while keeping hips level.", "Calf Raise": "Stand tall and slowly lift and lower both heels.", "Bent-knee Calf Raise": "Maintain a slight squat while lifting and lowering heels.", "Wall Push-up": "Lower your chest toward the wall, then push away.", "Wide Push-up": "Place hands just outside shoulders and lower with control.", "Prone W Raise": "Lie face down and lift bent arms while squeezing shoulder blades.", "Reverse Snow Angel": "Lie face down and sweep arms from hips toward overhead.", "Cable Curl": "Keep your elbows still and curl the low cable toward your shoulders.", "Close-grip Push-ups": "Keep hands under shoulders and elbows near your sides as you press.", "Chest Supported Row": "Keep your chest against the pad and pull your elbows toward your hips.", "One Arm Dumbbell Row": "Brace with one hand and row toward your hip. Switch sides.", "Leg Extension": "Align knees with the pivot and extend smoothly without kicking.", "Seated Leg Curl": "Keep hips on the seat and draw heels under the chair.", "Self-resisted Reverse Curl": "Palm down, bend one elbow against light pressure from your other hand. Switch sides.", "Wall Sit": "Keep your back supported on the wall and hold a comfortable depth.", "Sliding Leg Curl": "From a bridge slide your heels toward you on a smooth floor.", "Dip": "Use stable parallel bars. Lower only through a comfortable range, then press up without swinging."};
const copy={
 en:['Watch form','Replay','Close','Movement guide','Slow motion','Show all videos'],
 ar:['شاهد الطريقة','إعادة','إغلاق','دليل الحركة','عرض بطيء','عرض كل الفيديوهات'],
 he:['צפייה בהדגמה','הפעלה חוזרת','סגירה','הדגמת תנועה','הילוך איטי','כל הסרטונים'],
 es:['Ver técnica','Repetir','Cerrar','Guía de movimiento','Cámara lenta','Todos los vídeos'],
 fr:['Voir le geste','Revoir','Fermer','Guide du mouvement','Ralenti','Toutes les vidéos'],
 de:['Technik ansehen','Wiederholen','Schließen','Bewegungsablauf','Zeitlupe','Alle Videos'],
 tr:['Tekniği izle','Tekrarla','Kapat','Hareket rehberi','Ağır çekim','Tüm videolar'],
 pt:['Ver execução','Repetir','Fechar','Guia do movimento','Câmera lenta','Todos os vídeos'],
 ru:['Техника','Повторить','Закрыть','Техника движения','Замедлить','Все видео'],
 it:['Guarda la tecnica','Ripeti','Chiudi','Guida al movimento','Rallentatore','Tutti i video']
};
const lang=()=>window.uiLanguage?.()||document.documentElement.lang?.split('-')[0]||'en';
const label=i=>(copy[lang()]||copy.en)[i];
const index=name=>{
 const key=name.toLowerCase(),exact=names.findIndex(n=>n.toLowerCase()===key);
 return exact<0?names.findIndex(n=>n.toLowerCase()===key+'s'):exact
};
const html=name=>'<button type="button" class="demo-open" data-demo="'+index(name)+'" translate="no"><span aria-hidden="true">▶</span> '+label(0)+'</button>';
let dialog,vid,last;
function show(i){
 if(!names[i])return;
 if(!dialog){
 dialog=document.createElement('dialog');dialog.className='demo-view';dialog.setAttribute('aria-labelledby','demo-name');dialog.setAttribute('translate','no');
 dialog.innerHTML='<div class="demo-head"><div><small></small><h2 id="demo-name"></h2></div><button type="button" data-stop>✕</button></div><video playsinline muted loop controls preload="none"></video><p dir="auto"></p><div class="demo-foot"><button type="button" data-replay></button><button type="button" data-speed="0.5">0.5×</button><button type="button" data-speed="1">1×</button></div>';
 document.body.append(dialog);vid=dialog.querySelector('video');
 dialog.querySelector('[data-stop]').onclick=()=>dialog.close();
 dialog.querySelector('[data-replay]').onclick=()=>{vid.currentTime=0;vid.play().catch(()=>{})};
 dialog.querySelectorAll('[data-speed]').forEach(b=>b.onclick=()=>{vid.playbackRate=+b.dataset.speed});
 vid.onratechange=()=>dialog.querySelectorAll('[data-speed]').forEach(b=>b.setAttribute('aria-pressed',String(vid.playbackRate===+b.dataset.speed)));
 dialog.onclose=()=>{if(dialog.open)return;vid.pause();vid.removeAttribute('src');vid.load();last?.focus({preventScroll:true})};
 dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}};
 window.addEventListener('popstate',()=>dialog.close())
 }
 const name=names[i],guide=window.BodyModeExercises?.get(name),tr=window.bmText||((s)=>s);
 const cue=cues[name]||guide?.steps?.slice(0,2).join(' ')||'';
 dialog.querySelector('small').textContent=label(3)+'  /  '+String(i+1).padStart(2,'0');
 dialog.querySelector('h2').textContent=tr(name);
 dialog.querySelector('p').textContent=tr(cue);
 dialog.querySelector('[data-stop]').ariaLabel=label(2);dialog.querySelector('[data-replay]').textContent='↺ '+label(1);
 dialog.querySelector('[data-speed]').ariaLabel=label(4);
 vid.ariaLabel=tr(name);vid.muted=true;vid.src='/demos/'+String(i).padStart(2,'0')+'.mp4';vid.playbackRate=1;vid.onratechange();
 dialog.showModal();dialog.scrollTop=0;vid.play().catch(()=>{})
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-demo]');if(!b)return;
 e.preventDefault();e.stopPropagation();last=b;
 const name=b.closest('form')?.querySelector('select[name=move],select[name=movement]')?.value;
 show(name?index(name):+b.dataset.demo)
},true);
window.BMDemo={names,html,index,cues,show,label};
document.addEventListener('bm-language',()=>document.querySelectorAll('.demo-open').forEach(b=>b.lastChild.data=' '+label(0)));
})();
