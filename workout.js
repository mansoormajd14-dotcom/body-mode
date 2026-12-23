
/*
  BODY MODE — workout.js
  Personalized workouts + exercise guides +
  exercise replacement + Supabase Workout Tracker.

  Load scripts in dashboard.html in this order:
  1. supabase.js
  2. exercise-library.js
  3. workout-tracker.js
  4. workout.js
  5. workout-history.js
*/

(() => {
  "use strict";

  const GOLD = "#e8bc50";

  function bodyModeWeek(p) {
  const n=Math.min(7,Math.max(1,Math.floor(+p.days||3)));
  const slots=[[],[0],[0,3],[0,2,4],[0,1,3,4],[0,1,2,4,5],[0,1,2,3,4,5],[0,1,2,3,4,5,6]][n].map(d=>(d+Math.min(6,Math.max(0,Math.floor(+p.startDay||0))))%7);
  const advanced=p.experience==='advanced', beginner=p.experience==='beginner';
  const easy=p.recovery==='light'||p.effort==='easy';
  const hard=!easy&&!beginner&&(p.effort==='hard'||advanced&&p.effort!=='steady');
  const reserve=easy?4:beginner?3:hard?1:2;
  const warm=p.warmup==='extended'?10:p.warmup==='quick'?3:5;
  const priority=group=>p.priority===group||p.priority==='arms'&&['biceps','triceps'].includes(group)||p.priority==='legs'&&group==='hinge';
  const cycles={upper_lower:['upper','lower'],ppl:['push','pull','legs'],arnold:['chest_back','shoulders_arms','legs'],full_body:['full']};
  const cycle=cycles[p.split] || (n<=3?cycles.full_body:n===4?cycles.upper_lower:n===5?[...cycles.ppl,...cycles.upper_lower]:cycles.ppl);
  // Each column supplies a different movement for the same training role.
  const gym=[
    ['Bench Press|Plant your feet and lower the bar to mid-chest before pressing up.','Incline Dumbbell Press|Keep your shoulder blades back and press above your upper chest.'],
    ['Seated Row|Sit tall and pull the handle toward your ribs without rocking.','Lat Pulldown|Drive your elbows down and bring the bar toward your upper chest.'],
    ['Shoulder Press|Keep ribs down and press vertically without arching.','Lateral Raise|Lead with the elbows and stop at shoulder height.'],
    ['Biceps Curl|Keep elbows at your sides and lower slowly.','Hammer Curl|Keep palms facing inward and avoid swinging.'],
    ['Triceps Pushdown|Pin elbows to your sides and straighten your arms.','Overhead Triceps Extension|Keep elbows close and lower the weight behind your head.'],
    ['Leg Press|Keep hips against the pad and knees tracking over toes.','Goblet Squat|Hold the weight at your chest and sit between your hips.'],
    ['Romanian Deadlift|Push hips back with soft knees and keep the weights close.','Hip Thrust|Brace against a bench and lift hips until your torso is level.'],
    ['Leg Curl|Keep hips still and curl heels toward your seat.','Reverse Lunge|Step back and drive through the front foot. Repeat on each side.'],
    ['Standing Calf Raise|Rise onto your toes, pause and lower fully.','Seated Calf Raise|Keep knees bent and lift heels through a comfortable range.'],
    ['Dead Bug|Keep your back against the floor and extend opposite limbs. Alternate sides.','Bird Dog|From all fours reach opposite limbs out without twisting. Alternate sides.'],
    ['Cable Fly|Keep elbows soft and bring hands together at chest level.','Machine Chest Press|Set handles at chest height and press without shrugging.'],
    ['Face Pull|Pull the rope toward your brow and separate your hands.','Reverse Fly|Keep elbows soft and open your arms without shrugging.']
  ];
  const home=[
    ['Push-up|Keep your body straight and lower your chest between your hands. Use knees if needed.','Pause Push-up|Pause just above the floor for one second, then press up.'],
    ['Prone Pulldown|Lie face down, reach overhead and draw elbows toward your ribs.','Self-resisted Row|Resist one wrist with your other hand as you pull toward your hip. Switch sides.'],
    ['Pike Push-up|Raise hips and bend elbows to lower your head between your hands.','Wall Slide|Keep forearms on the wall and slide upward without flaring ribs.'],
    ['Self-resisted Biceps Curl|Press down with the opposite hand as you curl palm up. Switch sides.','Self-resisted Hammer Curl|Keep thumb up and resist the wrist with your other hand. Switch sides.'],
    ['Wall Triceps Extension|Place hands on a wall, bend elbows toward it and press away.','Self-resisted Triceps Extension|Hold one elbow still and resist straightening it with your other hand. Switch sides.'],
    ['Bodyweight Squat|Sit between your hips and push through the whole foot.','Split Squat|Stagger feet and lower the back knee vertically. Switch sides.'],
    ['Glute Bridge|Lie on your back and lift your hips without arching.','Bodyweight Good Morning|Soften knees and push hips back with a long spine.'],
    ['Reverse Lunge|Step back and push through the front foot. Switch sides.','Bridge Walkout|From a bridge take short heel steps out and back while keeping hips level.'],
    ['Calf Raise|Stand tall and slowly lift and lower both heels.','Bent-knee Calf Raise|Maintain a slight squat while lifting and lowering heels.'],
    gym[9],
    ['Wall Push-up|Lower your chest toward the wall, then push away.','Wide Push-up|Place hands just outside shoulders and lower with control.'],
    ['Prone W Raise|Lie face down and lift bent arms while squeezing shoulder blades.','Reverse Snow Angel|Lie face down and sweep arms from hips toward overhead.']
  ];
  gym.push(
    ['Cable Curl|Keep your elbows still and curl the low cable toward your shoulders.','Cable Curl|Keep your elbows still and curl the low cable toward your shoulders.'],
    ['Close-grip Push-ups|Keep hands under shoulders and elbows near your sides as you press.','Close-grip Push-ups|Keep hands under shoulders and elbows near your sides as you press.'],
    ['Chest Supported Row|Keep your chest against the pad and pull your elbows toward your hips.','One Arm Dumbbell Row|Brace with one hand and row toward your hip. Switch sides.'],
    ['Leg Extension|Align knees with the pivot and extend smoothly without kicking.','Seated Leg Curl|Keep hips on the seat and draw heels under the chair.']
  );
  home.push(
    ['Self-resisted Reverse Curl|Palm down, bend one elbow against light pressure from your other hand. Switch sides.','Self-resisted Reverse Curl|Palm down, bend one elbow against light pressure from your other hand. Switch sides.'],
    gym[13],home[11],
    [home[5][1],home[5][0]]
  );
  const roles={upper:[0,1,2,3,4],lower:[5,6,7,8,9],legs:[5,6,7,8,9],push:[0,2,4,10],pull:[1,11,3],chest_back:[0,1,10,11],shoulders_arms:[2,3,4,11],full:[5,0,1,6,2,3,4,9]};
  const seen={};
  return Array.from({length:7},(_,day)=>{
    const i=slots.indexOf(day);
    if(i<0)return null;
    const type=n<cycle.length?'full':cycle[i%cycle.length];
    const k=seen[type]||0;
    seen[type]=k+1;
    const homeDay=p.location==='home'||p.equipment==='bodyweight'||(p.location==='both'&&i%2===1);
    const bank=homeDay?home:gym;
    const duration=+p.duration||60;
    const ids=[...roles[type]];
    if(duration>=60 && ['upper','pull','chest_back'].includes(type))ids.push(1);
    if(duration>=75 && type==='upper')ids.push(0);
    if(type==='upper'&&ids.length>5)ids.splice(2,0,...ids.splice(5));
    
    const groups=['chest','back','shoulders','biceps','triceps','legs','hinge','legs','calves','core','chest','back','biceps','triceps','back','legs'];
    const choices=ids.map((id,j)=>[id,(k+Number(ids.indexOf(id)!==j))%2]);
    const used=new Set(choices.map(([id,v])=>bank[id][v].split('|')[0]));
    function fill(group,target,pool){
      let count=choices.filter(([id])=>groups[id]===group).length;
      for(const [id,variant] of pool){
        if(count>=target)break;
        const v=(k+variant)%2,name=bank[id][v].split('|')[0];
        if(!used.has(name)){choices.push([id,v]);used.add(name);count++}
      }
    }
    const focus=duration>=75?4:3;
    const repeats=n<cycle.length?n:Array.from({length:n},(_,j)=>cycle[j%cycle.length]).filter(v=>v===type).length;
    const multi=type==='full'||type==='upper';
    const distributed=multi&&repeats>1&&(type==='full'||duration<60);
    const major=distributed?2:multi?3:focus;
    const arms=distributed?2:3;
    if(['upper','push','chest_back','full'].includes(type))fill('chest',major,[[10,0],[0,1],[10,1]]);
    if(['upper','pull','chest_back','full'].includes(type))fill('back',major,[[14,0],[1,1],[14,1],[11,0],[11,1]]);
    if(['upper','pull','shoulders_arms','full'].includes(type))fill('biceps',arms,[[12,0],[3,1]]);
    if(['upper','push','shoulders_arms','full'].includes(type))fill('triceps',arms,[[13,0],[4,1]]);
    if(['push','shoulders_arms'].includes(type))fill('shoulders',2,[[2,1]]);
    if(['legs','lower'].includes(type)){
      fill('legs',3,[[15,0],[5,1]]);
      fill('hinge',2,[[6,1]]);
      if(duration>=60)fill('core',2,[[9,1]]);
    }
    if(type==='full'&&repeats>2&&k%3===2){
      for(const [j,id] of [[choices.findIndex(([id])=>id===3),3],[choices.findIndex(([id])=>id===4),4]])choices[j]=[id,1];
    }
    if(!p.keepOrder){
      const order=type==='full'?[5,0,1,6,10,14,2,3,4,12,13,9]:[0,1,10,14,5,6,7,15,2,11,3,4,12,13,8,9];
      choices.sort(([a],[b])=>Number(priority(groups[b]))-Number(priority(groups[a]))||order.indexOf(a)-order.indexOf(b))
    }
    const exercises=choices.map(([id,alt],j)=>{
      const [name,instructions]=bank[id][alt].split('|');
      const [other,cue]=bank[id][1-alt].split('|');
      const main=[0,1,5,6].includes(id)||id===2&&!alt;
      const heavy=p.goal==='strength'&&main&&!homeDay&&!beginner&&!easy&&j<3;
      const conditioning=['fitness','fat_loss'].includes(p.goal);
      const reps=name==='Wall Sit'?(easy?'15–20 s':hard?'30–45 s':'20–30 s'):heavy?'4–6':p.goal==='strength'&&main&&!easy?'6–8':conditioning?(hard?'14–16':'12–15'):main?(hard&&!homeDay?'6–9':hard?'12–16':'8–12'):hard?'12–15':'10–15';
      const base=heavy?150:conditioning?(p.goal==='fat_loss'?45:60):main?90:60;
      const rest=p.pace==='long'?base+30:p.pace==='short'?Math.max(heavy?120:35,base-15):base;
      return {name,instructions,sets:1,reps,rest,other,cue,group:groups[id],main}
    });
    // Budget additional sets after one pass through each movement.
    const work=(p.tempo==='slow'?60:p.tempo==='pause'?55:45)+(hard&&p.effort==='hard'?1:0);
    const finish=p.goal==='fat_loss'?Math.min(10,Math.floor(duration/10)):0;
    let spare=(duration-warm-finish)*60-choices.length*(work+20);
    const limit=easy||beginner?2:hard&&advanced?4:3;
    const maxSets=Math.max(choices.length,Math.min(easy?12:beginner?14:advanced&&hard?26:hard?23:20,Math.floor((hard?52:42)/repeats),Math.floor(duration/5)+8));
    let total=choices.length;
    const queue=[...exercises].sort((a,b)=>Number(priority(b.group))-Number(priority(a.group))||Number(b.main)-Number(a.main));
    for(let pass=2;pass<=limit;pass++)for(const e of queue){
      const cost=e.rest+work;
      if(e.sets!==pass-1||spare<cost||total>=maxSets||pass>3&&!e.main||pass>2&&(p.goal==='maintain'||n>=6&&!hard)||pass>Math.ceil(12/(repeats*arms))&&['biceps','triceps'].includes(e.group))continue;
      e.sets++;total++;spare-=cost
    }
    // Move one working set to the chosen muscle without extending the time budget.
    const target=queue.find(e=>priority(e.group)&&e.sets<limit);
    if(target){
      const donor=[...queue].reverse().find(e=>!priority(e.group)&&e.sets>1&&e.rest+spare>=target.rest);
      if(donor){donor.sets--;target.sets++;spare+=donor.rest-target.rest}
    }
    const tempo=p.tempo==='slow'?'Lower for 3 seconds.':p.tempo==='pause'?'Pause for 1 second at the turnaround.':'Use smooth, controlled reps.';
    const progression=easy?'Keep the load comfortable this week.':p.progression==='form'?'Repeat the load until every rep is controlled.':homeDay&&p.progression!=='reps'?'Move to a harder variation once all sets feel controlled.':p.progression==='reps'?'Add one clean rep per set next time within the range.':'Once every set reaches the top of the range with good form, use the smallest weight increase.';
    const focusNote=queue.some(e=>priority(e.group))?' · '+queue[0].name+' · '+(easy?'Keep the load comfortable this week.':'Start with your priority muscle.'):'';
    const challenge=hard&&p.effort==='hard'?' · Pause for 1 second on the last clean rep of each set.':'';
    const finisher=finish?' · '+finish+' min brisk walk after training.':'';
    const guidance=warm+' min warm-up · '+(warm===10?'Start with easy movement and two light practice sets.':'Start with easy movement and rehearse the first lift.')+' · Stop with '+reserve+' good '+(reserve===1?'rep':'reps')+' left. · '+tempo+' · '+progression+focusNote+challenge+finisher;
    return {type,finish,guidance,reserve,warm,total,variant:String.fromCharCode(65+k),sessionIndex:i,location:homeDay?'home':'gym',exercises};
  });
}

  const alternatives = [
    ["Bench Press", "Dumbbell Bench Press", "Chest Press", "Push-ups"],
    ["Incline Dumbbell Press", "Incline Bench Press", "Incline Chest Press", "Incline Push-ups"],
    ["Lat Pulldown", "Pull-up", "Assisted Pull-up", "Band Pulldown"],
    ["Seated Row", "Chest Supported Row", "One Arm Dumbbell Row", "Backpack Row"],
    ["Squat / Leg Press", "Leg Press", "Goblet Squat", "Bodyweight Squat"],
    ["Romanian Deadlift", "Dumbbell Romanian Deadlift", "Backpack Romanian Deadlift"],
    ["Leg Curl", "Seated Leg Curl", "Sliding Leg Curl"],
    ["Leg Extension", "Single Leg Extension", "Wall Sit"],
    ["Calf Raise", "Standing Calf Raise", "Seated Calf Raise"],
    ["Shoulder Press", "Dumbbell Shoulder Press", "Machine Shoulder Press", "Pike Push-ups"],
    ["Lateral Raise", "Cable Lateral Raise", "Water Bottle Lateral Raise"],
    ["Rear Delt Fly", "Reverse Pec Deck", "Bent-over Reverse Fly"],
    ["Biceps Curl", "Cable Curl", "Backpack Curl"],
    ["Triceps Pushdown", "Overhead Triceps Extension", "Close-grip Push-ups"]
  ];

  const homeNames = new Set([
    "Push-ups",
    "Incline Push-ups",
    "Band Pulldown",
    "Backpack Row",
    "Bodyweight Squat",
    "Backpack Romanian Deadlift",
    "Sliding Leg Curl",
    "Wall Sit",
    "Standing Calf Raise",
    "Pike Push-ups",
    "Water Bottle Lateral Raise",
    "Bent-over Reverse Fly",
    "Backpack Curl",
    "Close-grip Push-ups",
    "Plank"
  ]);

  const translations = {
    en: {
      title: "YOUR WORKOUT PLAN",
      subtitle: "Personalized training based on your fitness profile.",
      missing: "Complete your fitness profile to unlock your workout plan.",
      profile: "Complete Fitness Profile",
      rest: "Recovery Day",
      sets: "Sets",
      reps: "Reps",
      guide: "Exercise Guide",
      muscles: "Target Muscles",
      steps: "How to Perform",
      mistakes: "Common Mistakes",
      replace: "Replace Exercise",
      choose: "Choose an alternative",
      today: "Use This Session",
      save: "Save Permanently",
      saved: "Exercise saved.",
      error: "Could not load workouts.",
      days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      labels: {
        full: "Full Body",
        upper: "Upper Body",
        lower: "Lower Body",
        push: "Push Day",
        pull: "Pull Day",
        legs: "Leg Day",
        chest_back: "Chest & Back",
        shoulders_arms: "Shoulders & Arms"
      },
      beginner: "Beginner-friendly plan",
      noGuide: "Guide not available yet.",
      tracking: "Workout Tracking",
      loading: "Loading your plan...",
      retry: "Retry",
      change: "Change",
      noAlternatives: "No alternatives available."
    },
    ar: {
      title: "خطة تمارينك",
      subtitle: "تمارين مخصصة حسب ملفك الرياضي.",
      missing: "كمّل ملفك الرياضي عشان تظهر خطة التمارين.",
      profile: "إكمال الملف الرياضي",
      rest: "يوم راحة",
      sets: "مجموعات",
      reps: "تكرارات",
      guide: "شرح التمرين",
      muscles: "العضلات المستهدفة",
      steps: "طريقة الأداء",
      mistakes: "أخطاء شائعة",
      replace: "تغيير التمرين",
      choose: "اختار تمرين بديل",
      today: "لهذه الحصة",
      save: "حفظ بشكل دائم",
      saved: "تم حفظ التمرين.",
      error: "تعذر تحميل التمارين.",
      days: ["الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت", "الأحد"],
      labels: {
        full: "الجسم كامل",
        upper: "الجزء العلوي",
        lower: "الجزء السفلي",
        push: "تمارين الدفع",
        pull: "تمارين السحب",
        legs: "تمارين الأرجل",
        chest_back: "الصدر والظهر",
        shoulders_arms: "الأكتاف والذراعين"
      },
      beginner: "خطة مناسبة للمبتدئين",
      noGuide: "الشرح غير متوفر حاليًا.",
      tracking: "تسجيل التمرين",
      loading: "جارٍ تحميل خطتك...",
      retry: "إعادة المحاولة",
      change: "تغيير",
      noAlternatives: "لا توجد بدائل."
    },
    he: {
      title: "תוכנית האימונים שלך",
      subtitle: "אימונים מותאמים לפרופיל הכושר שלך.",
      missing: "השלם את פרופיל הכושר כדי לראות תוכנית אימונים.",
      profile: "השלמת פרופיל",
      rest: "יום מנוחה",
      sets: "סטים",
      reps: "חזרות",
      guide: "מדריך לתרגיל",
      muscles: "שרירים",
      steps: "אופן הביצוע",
      mistakes: "טעויות נפוצות",
      replace: "החלפת תרגיל",
      choose: "בחר תרגיל חלופי",
      today: "לאימון הנוכחי",
      save: "שמירה קבועה",
      saved: "התרגיל נשמר.",
      error: "לא ניתן לטעון אימונים.",
      days: ["שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת", "ראשון"],
      labels: {
        full: "גוף מלא",
        upper: "פלג גוף עליון",
        lower: "פלג גוף תחתון",
        push: "דחיפה",
        pull: "משיכה",
        legs: "רגליים",
        chest_back: "חזה וגב",
        shoulders_arms: "כתפיים וידיים"
      },
      beginner: "תוכנית למתחילים",
      noGuide: "המדריך עדיין לא זמין.",
      tracking: "מעקב אימונים",
      loading: "טוען תוכנית...",
      retry: "נסה שוב",
      change: "שינוי",
      noAlternatives: "אין חלופות."
    }
  };

  const extraCopy = {
    en: { split: "Training style", auto: "Recommended for me", full_body: "Full body", upper_lower: "Upper / lower", ppl: "Push / pull / legs (PPL)", arnold: "Arnold split", goal: "Goal-based plan", goalNote: "Sets and reps are adjusted to your goal. For fat loss, nutrition and daily activity matter too.", video: "Find a video demo", strength: "Strength focus", muscle: "Muscle growth focus", fat_loss: "Fat-loss support", fitness: "General fitness", maintain: "Maintenance" },
    ar: { split: "نظام التمرين", auto: "الأنسب إليّ", full_body: "الجسم كامل", upper_lower: "علوي / سفلي", ppl: "دفع / سحب / أرجل (PPL)", arnold: "تقسيمة أرنولد", goal: "خطة حسب هدفك", goalNote: "تم ضبط المجموعات والتكرارات حسب هدفك. خسارة الدهون تعتمد أيضًا على التغذية والنشاط اليومي.", video: "ابحث عن فيديو لشرح التمرين", strength: "زيادة القوة", muscle: "بناء العضلات", fat_loss: "دعم خسارة الدهون", fitness: "لياقة عامة", maintain: "المحافظة على المستوى" },
    he: { split: "סגנון אימון", auto: "מומלץ עבורי", full_body: "כל הגוף", upper_lower: "עליון / תחתון", ppl: "דחיפה / משיכה / רגליים (PPL)", arnold: "חלוקת ארנולד", goal: "תוכנית לפי מטרה", goalNote: "הסטים והחזרות מותאמים למטרה שלך. ירידה בשומן תלויה גם בתזונה ובפעילות היומית.", video: "חפש סרטון הדגמה", strength: "דגש על כוח", muscle: "דגש על בניית שריר", fat_loss: "תמיכה בירידה בשומן", fitness: "כושר כללי", maintain: "שמירה על הכושר" },
    es: { split: "Estilo de entrenamiento", auto: "Recomendado para mí", full_body: "Cuerpo completo", upper_lower: "Superior / inferior", ppl: "Empuje / tirón / piernas (PPL)", arnold: "Rutina Arnold", goal: "Plan según tu objetivo", goalNote: "Las series y repeticiones se ajustan a tu objetivo. La pérdida de grasa también depende de la alimentación y la actividad diaria.", video: "Buscar video de demostración", strength: "Enfoque en fuerza", muscle: "Enfoque en músculo", fat_loss: "Apoyo para perder grasa", fitness: "Condición física general", maintain: "Mantenimiento" },
    fr: { split: "Style d’entraînement", auto: "Recommandé pour moi", full_body: "Corps entier", upper_lower: "Haut / bas", ppl: "Poussée / tirage / jambes (PPL)", arnold: "Routine Arnold", goal: "Programme selon votre objectif", goalNote: "Les séries et répétitions suivent votre objectif. La perte de graisse dépend aussi de l’alimentation et de l’activité quotidienne.", video: "Chercher une vidéo de démonstration", strength: "Objectif force", muscle: "Objectif prise de muscle", fat_loss: "Soutien à la perte de graisse", fitness: "Condition physique générale", maintain: "Maintien" },
    de: { split: "Trainingsstil", auto: "Für mich empfohlen", full_body: "Ganzkörper", upper_lower: "Oberkörper / Unterkörper", ppl: "Drücken / Ziehen / Beine (PPL)", arnold: "Arnold-Split", goal: "Plan passend zu deinem Ziel", goalNote: "Sätze und Wiederholungen sind auf dein Ziel abgestimmt. Fettverlust hängt auch von Ernährung und täglicher Aktivität ab.", video: "Trainingsvideo suchen", strength: "Kraftfokus", muscle: "Muskelaufbau", fat_loss: "Unterstützung beim Fettabbau", fitness: "Allgemeine Fitness", maintain: "Erhalt" },
    tr: { split: "Antrenman tarzı", auto: "Bana önerilen", full_body: "Tüm vücut", upper_lower: "Üst / alt", ppl: "İtiş / çekiş / bacak (PPL)", arnold: "Arnold bölünmesi", goal: "Hedefine göre plan", goalNote: "Set ve tekrarlar hedefine göre ayarlanır. Yağ kaybı beslenme ve günlük hareketliliğe de bağlıdır.", video: "Hareket videosu ara", strength: "Güç odaklı", muscle: "Kas gelişimi odaklı", fat_loss: "Yağ kaybı desteği", fitness: "Genel kondisyon", maintain: "Koruma" },
    pt: { split: "Estilo de treino", auto: "Recomendado para mim", full_body: "Corpo inteiro", upper_lower: "Superior / inferior", ppl: "Empurrar / puxar / pernas (PPL)", arnold: "Divisão Arnold", goal: "Plano conforme o objetivo", goalNote: "Séries e repetições são ajustadas ao objetivo. A perda de gordura também depende da alimentação e da atividade diária.", video: "Pesquisar vídeo demonstrativo", strength: "Foco em força", muscle: "Foco em ganho muscular", fat_loss: "Apoio à perda de gordura", fitness: "Condicionamento geral", maintain: "Manutenção" },
    ru: { split: "Стиль тренировок", auto: "Рекомендовано для меня", full_body: "Всё тело", upper_lower: "Верх / низ", ppl: "Жим / тяга / ноги (PPL)", arnold: "Сплит Арнольда", goal: "План по вашей цели", goalNote: "Подходы и повторы подобраны под цель. Снижение жира также зависит от питания и ежедневной активности.", video: "Найти видео с техникой", strength: "Акцент на силу", muscle: "Акцент на рост мышц", fat_loss: "Поддержка снижения жира", fitness: "Общая физическая форма", maintain: "Поддержание" },
    it: { split: "Stile di allenamento", auto: "Consigliato per me", full_body: "Corpo intero", upper_lower: "Parte alta / bassa", ppl: "Spinta / tirata / gambe (PPL)", arnold: "Split Arnold", goal: "Programma in base all’obiettivo", goalNote: "Serie e ripetizioni sono adattate al tuo obiettivo. La perdita di grasso dipende anche da alimentazione e attività quotidiana.", video: "Cerca un video dimostrativo", strength: "Focus forza", muscle: "Focus crescita muscolare", fat_loss: "Supporto alla perdita di grasso", fitness: "Forma fisica generale", maintain: "Mantenimento" }
  };

  function extra(key) {
    return (extraCopy[languageCode()] || extraCopy.en)[key] || extraCopy.en[key] || key;
  }

  const videoText = {
    en: { watch: "Watch free demonstration", browse: "Find videos on Wikimedia Commons", credit: "Video credit", license: "License" },
    ar: { watch: "شاهد عرض التمرين المجاني", browse: "ابحث عن فيديو في ويكيميديا كومنز", credit: "مصدر الفيديو", license: "الترخيص" },
    he: { watch: "צפה בהדגמת תרגיל חינמית", browse: "חפש סרטונים בוויקישיתוף", credit: "קרדיט לסרטון", license: "רישיון" },
    es: { watch: "Ver demostración gratuita", browse: "Buscar videos en Wikimedia Commons", credit: "Crédito del video", license: "Licencia" },
    fr: { watch: "Voir la démonstration gratuite", browse: "Chercher des vidéos sur Wikimedia Commons", credit: "Crédit vidéo", license: "Licence" },
    de: { watch: "Kostenlose Übung ansehen", browse: "Videos auf Wikimedia Commons suchen", credit: "Videonachweis", license: "Lizenz" },
    tr: { watch: "Ücretsiz hareket gösterimini izle", browse: "Wikimedia Commons'ta video ara", credit: "Video kaynağı", license: "Lisans" },
    pt: { watch: "Ver demonstração gratuita", browse: "Pesquisar vídeos no Wikimedia Commons", credit: "Crédito do vídeo", license: "Licença" },
    ru: { watch: "Смотреть бесплатный показ", browse: "Искать видео в Wikimedia Commons", credit: "Автор видео", license: "Лицензия" },
    it: { watch: "Guarda la dimostrazione gratuita", browse: "Cerca video su Wikimedia Commons", credit: "Fonte del video", license: "Licenza" }
  };

  function videoTr(key) {
    return (videoText[languageCode()] || videoText.en)[key];
  }

  let profile = null;
  let userId = null;
  let loadVersion = 0;
  let trackers = [];

  const temporaryChanges = {};

  function languageCode() {
    let value = "en";

    try {
      value =
        typeof window.getLanguage === "function"
          ? window.getLanguage()
          : localStorage.getItem("bodymode_language") || "en";
    } catch (_) {}

    return ["en", "ar", "he", "es", "fr", "de", "tr", "pt", "ru", "it"].includes(value)
      ? value
      : "en";
  }

  function tr() {
    return translations[languageCode()] || translations.en;
  }

  function create(tag, className, text) {
    const node = document.createElement(tag);

    if (className) node.className = className;
    if (text !== undefined) {
      node.textContent = String(text);
    }

    return node;
  }

  function getClient() {
    return window.supabaseClient ||
      (typeof supabaseClient !== "undefined"
        ? supabaseClient
        : null);
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function alternativesFor(name, location) {
    const group = alternatives.find(
      names => names.includes(name)
    );

    if (!group) return [];

    return group.filter(candidate => {
      if (candidate === name) return false;
      if (location === "home") {
        return homeNames.has(candidate);
      }
      return true;
    });
  }

  function destroyTrackers() {
    trackers.forEach(instance => {
      try {
        instance?.destroy?.();
      } catch (error) {
        console.warn("Tracker cleanup:", error);
      }
    });

    trackers = [];
  }

  function styles() {
    if (document.getElementById("bm-workout-styles")) {
      return;
    }

    const style = create("style");
    style.id = "bm-workout-styles";

    style.textContent = `
      #workoutPlanSection {
        --bm-gold: #e8bc50;
        color: #fff;
        max-width: 1250px;
        margin: 38px auto;
        padding: 24px;
        background: #121214;
        border: 1px solid #403522;
        border-radius: 24px;
        box-sizing: border-box;
      }

      #workoutPlanSection * {
        box-sizing: border-box;
      }

      .bmw-heading {
        margin: 0;
        color: #e8bc50;
        font-size: clamp(23px, 4vw, 34px);
        font-weight: 900;
      }

      .bmw-plan-controls { display:flex; flex-wrap:wrap; align-items:center; gap:12px; margin:18px 0; }
      .bmw-plan-controls label { color:#f2dfae; font-weight:700; }
      .bmw-plan-controls select { min-width:220px; padding:11px 14px; color:#fff; background:#202024; border:1px solid #75613a; border-radius:10px; font:inherit; }
      .bmw-goal-note { flex-basis:100%; margin:0; color:#c9c4b8; font-size:.92rem; }
      .bmw-video-link { display:inline-flex; margin-top:10px; padding:9px 12px; color:#17140d; background:#e8bc50; border-radius:9px; font-weight:800; text-decoration:none; }
      .bmw-video-link:hover { filter:brightness(1.08); }

      .bmw-subtitle {
        margin: 10px 0 24px;
        color: #aaa;
        line-height: 1.6;
      }

      .bmw-grid {
        display: grid;
        grid-template-columns: repeat(
          auto-fit,
          minmax(min(100%, 340px), 1fr)
        );
        gap: 18px;
      }

      .bmw-day {
        background: #1b1b1e;
        border: 1px solid #343438;
        border-radius: 19px;
        padding: 17px;
        min-width: 0;
      }

      .bmw-day.is-rest {
        background: #171719;
      }

      .bmw-day-title {
        margin: 0 0 8px;
        color: #e8bc50;
        font-size: 20px;
      }

      .bmw-day-type {
        display: inline-block;
        margin-bottom: 17px;
        padding: 7px 12px;
        border-radius: 100px;
        background: #332a1b;
        color: #e8bc50;
        font-size: 12px;
        font-weight: 800;
      }

      .bmw-exercise {
        margin-top: 13px;
        padding: 15px;
        background: #242428;
        border: 1px solid #39393d;
        border-radius: 16px;
        min-width: 0;
      }

      .bmw-exercise-name {
        margin: 0 0 12px;
        font-size: 19px;
        color: #fff;
        overflow-wrap: anywhere;
      }

      .bmw-pills {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        margin-bottom: 13px;
      }

      .bmw-pill {
        background: #3a3122;
        color: #f2d17b;
        padding: 7px 11px;
        border-radius: 8px;
        font-size: 12px;
        font-weight: 800;
      }

      .bmw-details {
        border-top: 1px solid #414146;
        padding-top: 12px;
        margin-top: 12px;
      }

      .bmw-details summary {
        cursor: pointer;
        color: #e8bc50;
        font-size: 13px;
        font-weight: 800;
        padding: 4px 0;
      }

      .bmw-guide {
        color: #ccc;
        font-size: 13px;
        line-height: 1.7;
        padding-top: 10px;
      }

      .bmw-guide h4 {
        color: #e8bc50;
        margin: 12px 0 6px;
      }

      .bmw-guide ol,
      .bmw-guide ul {
        padding-inline-start: 22px;
      }

      .bmw-guide iframe {
        width: 100%;
        aspect-ratio: 16 / 9;
        border: 0;
        border-radius: 10px;
        margin-top: 10px;
      }

      .bmw-open-video { display:block; width:100%; max-height:420px; margin-top:12px; background:#090909; border-radius:12px; }
      .bmw-video-credit { margin:7px 0 0; color:#aaa; font-size:11px; }
      .bmw-video-credit a { color:#e8bc50; text-decoration:underline; }

      .bmw-select {
        display: block;
        width: 100%;
        background: #141416;
        border: 1px solid #555;
        color: #fff;
        padding: 12px;
        border-radius: 10px;
        margin: 12px 0;
        font-size: 14px;
      }

      .bmw-button {
        border: 0;
        background: #e8bc50;
        color: #111;
        padding: 11px 13px;
        border-radius: 10px;
        cursor: pointer;
        font-weight: 800;
        margin: 4px;
      }

      .bmw-button.secondary {
        background: #39393d;
        color: #fff;
      }

      .bmw-button:disabled {
        opacity: .5;
        cursor: not-allowed;
      }

      .bmw-status {
        color: #e8bc50;
        font-size: 12px;
        margin-top: 8px;
      }

      .bmw-rest {
        color: #aaa;
        margin: 8px 0;
      }

      @media (max-width: 600px) {
        #workoutPlanSection {
          padding: 14px;
          border-radius: 16px;
        }

        .bmw-day {
          padding: 12px;
        }

        .bmw-exercise {
          padding: 12px;
        }
      }
    `;

    document.head.appendChild(style);
  }

  function addGuide(card, name) {
    const text = tr();
    const details = create("details", "bmw-details");
    const summary = create("summary", "", text.guide);
    const content = create("div", "bmw-guide");

    details.appendChild(summary);

    const guide = window.BodyModeExercises?.get?.(name);

    if (!guide) {
      content.appendChild(
        create("p", "", text.noGuide)
      );
    } else {
      if (guide.muscles) {
        content.appendChild(
          create("h4", "", text.muscles)
        );

        content.appendChild(
          create(
            "p",
            "",
            Array.isArray(guide.muscles)
              ? guide.muscles.join(", ")
              : guide.muscles
          )
        );
      }

      function addList(title, values, ordered) {
        if (!values) return;

        const items = Array.isArray(values)
          ? values
          : [values];

        if (!items.length) return;

        content.appendChild(create("h4", "", title));

        const list = create(ordered ? "ol" : "ul");

        items.forEach(item => {
          list.appendChild(
            create("li", "", item)
          );
        });

        content.appendChild(list);
      }

      addList(text.steps, guide.steps, true);
      addList(text.mistakes, guide.mistakes, false);

    }

    details.appendChild(content);
    card.appendChild(details);
  }

  async function savePermanent(key, name) {
    const sb = getClient();

    if (!sb || !userId) {
      throw new Error("Not logged in.");
    }

    const { data, error } = await sb
      .from("fitness_profiles")
      .select("answers")
      .eq("user_id", userId)
      .single();

    if (error) throw error;

    const latest = data.answers || {};

    const updated = {
      ...latest,
      exerciseOverrides: {
        ...(latest.exerciseOverrides || {}),
        [key]: name
      }
    };

    const result = await sb
      .from("fitness_profiles")
      .update({ answers: updated })
      .eq("user_id", userId)
      .select("answers")
      .single();

    if (result.error) throw result.error;

    profile = result.data.answers;

    delete temporaryChanges[key];
  }

  function renderExercise(exercise, key, container, workoutKey) {
    const text = tr();

    const savedName = profile?.exerciseOverrides?.[key];

    const currentName =
      temporaryChanges[key] ||
      savedName ||
      exercise.name;

    const compact = Boolean(container.closest("[data-training-center]"));
    const card = create(compact ? "details" : "article", "bmw-exercise");
    const titleRow = compact ? create("summary", "training-exercise-summary") : card;
    if (compact) card.appendChild(titleRow);

    const heading = create(
      compact ? "strong" : "h4",
      "bmw-exercise-name",
      currentName
    );

    titleRow.appendChild(heading);

    const pills = create("div", "bmw-pills");

    pills.appendChild(
      create(
        "span",
        "bmw-pill",
        `${exercise.sets} ${text.sets}`
      )
    );

    pills.appendChild(
      create(
        "span",
        "bmw-pill",
        `${exercise.reps} ${text.reps}`
      )
    );

    pills.appendChild(create("span", "bmw-pill", "⏱ " + exercise.rest + " s"));
    titleRow.appendChild(pills);
    if (currentName === exercise.name) card.appendChild(create("p", "bmw-cue", exercise.instructions));

    if(window.BMDemo && BMDemo.index(currentName)>=0)card.insertAdjacentHTML('beforeend',BMDemo.html(currentName));
    if (window.BodyModeExercises?.get?.(currentName) || currentName !== exercise.name) addGuide(card, currentName);

    const choices = alternativesFor(
      currentName,
      exercise.location || profile?.location
    );

    if (choices.length) {
      const details = create("details", "bmw-details");
      details.appendChild(
        create("summary", "", text.replace)
      );

      const select = create("select", "bmw-select");
      select.setAttribute("aria-label", text.choose);

      const options = [currentName, ...choices];

      options.forEach(name => {
        const option = create("option", "", name);
        option.value = name;
        select.appendChild(option);
      });

      details.appendChild(select);

      const temporaryButton = create(
        "button",
        "bmw-button secondary",
        text.today
      );

      temporaryButton.type = "button";

      temporaryButton.addEventListener("click", () => {
        temporaryChanges[key] = select.value;
        renderPlan(profile);
      });

      const permanentButton = create(
        "button",
        "bmw-button",
        text.save
      );

      permanentButton.type = "button";

      select.addEventListener("change", () => {
        temporaryChanges[key] = select.value;
        renderPlan(profile);
      });

      const status = create("p", "bmw-status");

      permanentButton.addEventListener(
        "click",
        async () => {
          permanentButton.disabled = true;

          try {
            await savePermanent(key, select.value);
            renderPlan(profile);
          } catch (error) {
            console.error("Save exercise:", error);
            status.textContent =
              `${text.error} ${error.message || ""}`;

            permanentButton.disabled = false;
          }
        }
      );

      details.append(
        temporaryButton,
        permanentButton,
        status
      );

      card.appendChild(details);
    }

    // Mount the existing workout-tracker.js module.
    const trackerContainer = create("div");

    card.appendChild(trackerContainer);
    container.appendChild(card);

    if (window.BodyModeTracker?.mount) {
      try {
        const instance = window.BodyModeTracker.mount(
          trackerContainer,
          {
            exerciseName: currentName,
            exerciseKey: key + ":" + currentName,
            workoutKey,
            targetSets: exercise.sets
          }
        );

        trackers.push(instance);
      } catch (error) {
        console.error("Tracker mount error:", error);

        trackerContainer.appendChild(
          create("p", "bmw-status", text.error)
        );
      }
    } else {
      trackerContainer.appendChild(
        create(
          "p",
          "bmw-status",
          "Workout Tracker is not loaded."
        )
      );
    }
  }

  let selectedTrainingDay = (new Date().getDay() + 6) % 7;

  function renderPlan(data) {
    const dashboard = document.getElementById(
      "dashboardContent"
    );

    if (!dashboard) return;

    styles();
    destroyTrackers();

    let section = document.getElementById(
      "workoutPlanSection"
    );

    if (!section) {
      section = create("section");
      section.id = "workoutPlanSection";
      dashboard.appendChild(section);
    }

    section.replaceChildren();
    section.dir = ["ar", "he"].includes(languageCode()) ? "rtl" : "ltr";

    const text = tr();

    const compact = dashboard.hasAttribute("data-training-center");
    if (!compact) {
      section.appendChild(create("h2", "bmw-heading", text.title));
      section.appendChild(create("p", "bmw-subtitle", text.subtitle));
    }

    if (!data) {
      section.appendChild(
        create("p", "bmw-rest", text.missing)
      );

      const link = create(
        "a",
        "bmw-button",
        text.profile
      );

      link.href = "onboarding.html";
      link.style.display = "inline-block";
      link.style.textDecoration = "none";

      section.appendChild(link);
      return;
    }

    const days = clamp(
      Math.floor(Number(data.days) || 3),
      1,
      7
    );

    const controls = create("div", "bmw-plan-controls");
    const splitLabel = create("label", "", extra("split"));
    const splitSelect = create("select");
    splitSelect.setAttribute("aria-label", extra("split"));
    ["auto", "full_body", "upper_lower", "ppl", "arnold"].forEach(value => {
      const option = create("option", "", extra(value));
      option.value = value;
      option.selected = (data.split || "auto") === value;
      splitSelect.appendChild(option);
    });
    splitLabel.appendChild(splitSelect);
    controls.appendChild(splitLabel);
    controls.appendChild(create("p", "bmw-goal-note", `${extra("goal")}: ${extra(data.goal || "muscle")} — ${extra("goalNote")}`));
    splitSelect.addEventListener("change", async () => {
      splitSelect.disabled = true;
      try {
        const sb = getClient();
        if (!sb || !userId) throw new Error("تعذر حفظ الاختيار.");
        const { error } = await sb.from("fitness_profiles")
          .update({ answers: { ...profile, split: splitSelect.value } })
          .eq("user_id", userId);
        if (error) throw error;
        profile = { ...profile, split: splitSelect.value };
        renderPlan(profile);
      } catch (error) {
        console.error("Could not save workout style:", error);
        splitSelect.disabled = false;
        splitSelect.value = data.split || "auto";
        controls.appendChild(create("p", "bmw-status", text.error));
      }
    });
    if (!compact) section.appendChild(controls);

    const schedule = bodyModeWeek({...data,days});
    const sessionLabel = session => (text.labels[session.type] || session.type) + " " + session.variant;

    if (schedule[0].type === "full" && ["ppl","arnold","upper_lower"].includes(data.split)) section.append(create("p", "bmw-status", "Full body this week to cover all muscle groups in the selected days."));
    const grid = create("div", "bmw-grid");

    const picker = create("div", "training-week");
    picker.setAttribute("role", "group");
    picker.setAttribute("aria-label", "Weekly training schedule");
    const today = (new Date().getDay() + 6) % 7;

    if (compact) {
      const session = schedule[today];
      const summary = create("section", "training-workout-hero");
      summary.append(create("h2", "", "Today’s workout"));
      const sessionName = session ? (sessionLabel(session)) : text.rest;
      summary.append(create("p", "training-session-name", sessionName));
      const count = session ? session.exercises.length : 0;
      if (session) summary.append(create("p", "training-session-meta", count + " exercises · " + data.duration + " min"));
      const start = create("button", "btn training-start", session ? "Start workout" : "View weekly program");
      start.type = "button";
      start.addEventListener("click", () => {
        if (session && selectedTrainingDay !== today) {
          selectedTrainingDay = today;
          renderPlan(profile);
        }
        const target = document.getElementById(session ? "training-exercise-list" : "training-week-heading");
        const first = target?.querySelector("summary");
        if (first) first.parentElement.open = true;
        target?.scrollIntoView({ block: "start" });
        (first || target)?.focus({ preventScroll: true });
      });
      summary.append(start);
      section.append(summary);
      const weeklyHeading = create("h3", "training-subheading", "Your weekly program");
      weeklyHeading.id = "training-week-heading";
      weeklyHeading.tabIndex = -1;
      section.append(weeklyHeading, picker);
      const exerciseHeading = create("h3", "training-subheading", "Training exercises");
      section.append(exerciseHeading);
      grid.id = "training-exercise-list";
      grid.tabIndex = -1;
      grid.classList.add("training-day-view");
      schedule.forEach((session, dayIndex) => {
        const label = text.days[dayIndex] + (dayIndex === today ? " · Today" : "");
        const button = create("button", "training-day-button", text.days[dayIndex].slice(0, 2));
        button.setAttribute("aria-label", label + " · " + (session ? (sessionLabel(session)) : text.rest));
        button.type = "button";
        button.setAttribute("aria-pressed", String(dayIndex === selectedTrainingDay));
        const marker = create("small", "", session ? sessionLabel(session) : text.rest);
        marker.setAttribute("aria-hidden", "true");
        button.appendChild(marker);
        button.addEventListener("click", () => {
          if (dayIndex === selectedTrainingDay) return;
          selectedTrainingDay = dayIndex;
          renderPlan(profile);
          document.querySelectorAll(".training-day-button")[dayIndex]?.focus();
        });
        picker.appendChild(button);
      });
    }

    schedule.forEach((session, dayIndex) => {
      if (dashboard.hasAttribute("data-training-center") && dayIndex !== selectedTrainingDay) return;
      const card = create("article", "bmw-day");

      card.appendChild(
        create(
          "h3",
          "bmw-day-title",
          text.days[dayIndex]
        )
      );

      if (!session) {
        card.classList.add("is-rest");

        card.appendChild(
          create("p", "bmw-rest", "🛌 " + text.rest)
        );
      } else {
        card.appendChild(
          create(
            "span",
            "bmw-day-type",
            sessionLabel(session)
          )
        );

        const workoutKey = [
          data.split || "auto",
          session.sessionIndex
        ].join(":");

        const exercises = session.exercises;

        const lighter = dayIndex === today && dashboard.hasAttribute("data-training-center") && window.BodyModeTrainingLighter;
        exercises.forEach((exercise, index) => {
          const key = [
            data.split || "auto",
            session.sessionIndex,
            exercise.name
          ].join(":");

          exercise.location = session.location;
          renderExercise(
            lighter ? { ...exercise, sets: Math.max(1, exercise.sets - 1) } : exercise,
            key,
            card,
            workoutKey
          );
        });
      }

      grid.appendChild(card);
    });

    section.appendChild(grid);
    if (compact) {
      const settings = create("details", "training-workout-settings");
      settings.append(create("summary", "", "Workout preferences"), controls);
      section.append(settings);
    }
    window.dispatchEvent(new Event("bodymode:workoutplanupdated"));
  }

  async function loadPlan() {
    const version = ++loadVersion;

    try {
      const sb = getClient();

      if (!sb) {
        throw new Error(
          "supabaseClient is not available. Check script order."
        );
      }

      const { data: auth, error: authError } =
        await sb.auth.getUser();

      if (authError) throw authError;

      if (!auth?.user) {
        window.location.replace("login.html");
        return;
      }

      userId = auth.user.id;

      const { data, error } = await sb
        .from("fitness_profiles")
        .select("answers")
        .eq("user_id", userId)
        .maybeSingle();

      if (error) throw error;
      if (version !== loadVersion) return;

      profile = data?.answers || null;

      renderPlan(profile);
    } catch (error) {
      console.error("Body Mode workout error:", error);

      const dashboard = document.getElementById(
        "dashboardContent"
      );

      if (!dashboard) return;

      let section = document.getElementById(
        "workoutPlanSection"
      );

      if (!section) {
        section = create("section");
        section.id = "workoutPlanSection";
        dashboard.appendChild(section);
      }

      destroyTrackers();
      section.replaceChildren();

      section.appendChild(
        create(
          "p",
          "bmw-status",
          `${tr().error} ${error.message || ""}`
        )
      );

      const retry = create(
        "button",
        "bmw-button",
        tr().retry
      );

      retry.type = "button";
      retry.addEventListener("click", loadPlan);

      section.appendChild(retry);
    }
  }

  function onLanguageChange() {
    if (profile) {
      renderPlan(profile);
    } else {
      loadPlan();
    }
  }

  function initialize() {
    if (!document.getElementById("dashboardContent")) {
      return;
    }

    styles();
    loadPlan();

    document.addEventListener(
      "bodymode:languagechange",
      onLanguageChange
    );

    window.addEventListener(
      "bodymode:languagechange",
      onLanguageChange
    );
  }

  window.BodyModeWorkout = {
    reload: loadPlan,
    render: () => renderPlan(profile),
    version: "3.0.0"
  };

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      initialize,
      { once: true }
    );
  } else {
    initialize();
  }
})();

