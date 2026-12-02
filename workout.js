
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

  const plans = {
    full: [
      ["Squat / Leg Press", 3, "8–12"],
      ["Bench Press", 3, "8–12"],
      ["Lat Pulldown", 3, "10–12"],
      ["Romanian Deadlift", 3, "8–12"],
      ["Shoulder Press", 3, "10–12"],
      ["Plank", 3, "30–60 sec"]
    ],
    upper: [
      ["Bench Press", 3, "8–12"],
      ["Lat Pulldown", 3, "10–12"],
      ["Incline Dumbbell Press", 3, "10–12"],
      ["Seated Row", 3, "10–12"],
      ["Lateral Raise", 3, "12–15"],
      ["Biceps Curl", 3, "10–15"],
      ["Triceps Pushdown", 3, "10–15"]
    ],
    lower: [
      ["Squat / Leg Press", 4, "6–10"],
      ["Romanian Deadlift", 3, "8–12"],
      ["Leg Curl", 3, "10–15"],
      ["Leg Extension", 3, "10–15"],
      ["Calf Raise", 4, "12–20"]
    ],
    push: [
      ["Bench Press", 4, "6–10"],
      ["Incline Dumbbell Press", 3, "8–12"],
      ["Shoulder Press", 3, "8–12"],
      ["Lateral Raise", 3, "12–20"],
      ["Triceps Pushdown", 3, "10–15"]
    ],
    pull: [
      ["Lat Pulldown", 4, "8–12"],
      ["Seated Row", 3, "8–12"],
      ["Chest Supported Row", 3, "10–12"],
      ["Rear Delt Fly", 3, "12–20"],
      ["Biceps Curl", 3, "10–15"],
      ["Hammer Curl", 3, "10–15"]
    ],
    legs: [
      ["Squat / Leg Press", 4, "6–10"],
      ["Romanian Deadlift", 3, "8–12"],
      ["Leg Extension", 3, "10–15"],
      ["Leg Curl", 3, "10–15"],
      ["Calf Raise", 4, "12–20"]
    ],
    chest_back: [
      ["Bench Press", 4, "6–10"],
      ["Lat Pulldown", 4, "8–12"],
      ["Incline Dumbbell Press", 3, "8–12"],
      ["Seated Row", 3, "8–12"],
      ["Chest Supported Row", 3, "10–12"]
    ],
    shoulders_arms: [
      ["Shoulder Press", 3, "8–12"],
      ["Lateral Raise", 4, "12–20"],
      ["Rear Delt Fly", 3, "12–20"],
      ["Biceps Curl", 3, "10–15"],
      ["Hammer Curl", 3, "10–15"],
      ["Triceps Pushdown", 3, "10–15"]
    ]
  };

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

  const homeAlternatives = {
    "Bench Press": "Push-ups",
    "Dumbbell Bench Press": "Push-ups",
    "Chest Press": "Push-ups",
    "Incline Dumbbell Press": "Incline Push-ups",
    "Incline Bench Press": "Incline Push-ups",
    "Lat Pulldown": "Band Pulldown",
    "Pull-up": "Band Pulldown",
    "Assisted Pull-up": "Band Pulldown",
    "Seated Row": "Backpack Row",
    "Chest Supported Row": "Backpack Row",
    "One Arm Dumbbell Row": "Backpack Row",
    "Squat / Leg Press": "Bodyweight Squat",
    "Leg Press": "Bodyweight Squat",
    "Goblet Squat": "Bodyweight Squat",
    "Romanian Deadlift": "Backpack Romanian Deadlift",
    "Dumbbell Romanian Deadlift": "Backpack Romanian Deadlift",
    "Leg Curl": "Sliding Leg Curl",
    "Seated Leg Curl": "Sliding Leg Curl",
    "Leg Extension": "Wall Sit",
    "Single Leg Extension": "Wall Sit",
    "Calf Raise": "Standing Calf Raise",
    "Seated Calf Raise": "Standing Calf Raise",
    "Shoulder Press": "Pike Push-ups",
    "Dumbbell Shoulder Press": "Pike Push-ups",
    "Machine Shoulder Press": "Pike Push-ups",
    "Lateral Raise": "Water Bottle Lateral Raise",
    "Cable Lateral Raise": "Water Bottle Lateral Raise",
    "Rear Delt Fly": "Bent-over Reverse Fly",
    "Reverse Pec Deck": "Bent-over Reverse Fly",
    "Biceps Curl": "Backpack Curl",
    "Cable Curl": "Backpack Curl",
    "Triceps Pushdown": "Close-grip Push-ups",
    "Overhead Triceps Extension": "Close-grip Push-ups"
  };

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

  function splitFor(days, selected) {
    const count = clamp(Math.floor(Number(days) || 3), 1, 7);

    if ((selected === "ppl" || selected === "arnold") && count < 3) {
      return Array(count).fill("full");
    }

    if (selected === "full_body") {
      return Array(count).fill("full");
    }

    if (selected === "upper_lower") {
      return Array.from(
        { length: count },
        (_, i) => i % 2 === 0 ? "upper" : "lower"
      );
    }

    if (selected === "ppl") {
      const types = ["push", "pull", "legs"];
      return Array.from(
        { length: count },
        (_, i) => types[i % types.length]
      );
    }

    if (selected === "arnold") {
      const types = [
        "chest_back",
        "shoulders_arms",
        "legs"
      ];
      return Array.from(
        { length: count },
        (_, i) => types[i % types.length]
      );
    }

    if (count <= 3) {
      return Array(count).fill("full");
    }

    if (count === 4) {
      return ["upper", "lower", "upper", "lower"];
    }

    if (count === 5) {
      return ["push", "pull", "legs", "upper", "lower"];
    }

    return Array.from(
      { length: count },
      (_, i) => ["push", "pull", "legs"][i % 3]
    );
  }

  function exercisesFor(type, data) {
    let exercises = (plans[type] || plans.full).map(
      ([name, sets, reps]) => ({
        name,
        sets,
        reps
      })
    );

    const duration = Number(data.duration) || 60;

    const maxExercises =
      duration <= 30 ? 3 :
      duration <= 45 ? 4 :
      duration <= 60 ? 5 :
      duration <= 75 ? 6 : 8;

    exercises = exercises.slice(0, maxExercises);

    const goal = data.goal || "muscle";
    const isIsolation = name => /curl|raise|fly|pushdown|extension|calf/i.test(name);
    exercises = exercises.map(exercise => {
      const isolation = isIsolation(exercise.name);
      let sets = exercise.sets;
      let reps = exercise.reps;
      if (goal === "strength") {
        sets = isolation ? 3 : 4;
        reps = isolation ? "8–12" : "4–6";
      } else if (goal === "fat_loss" || goal === "fitness") {
        sets = isolation ? 2 : 3;
        reps = isolation ? "12–15" : "8–15";
      } else if (goal === "maintain") {
        sets = isolation ? 2 : 3;
        reps = "8–12";
      } else {
        sets = isolation ? 3 : 3;
        reps = isolation ? "10–15" : "8–12";
      }
      if (data.experience === "beginner") sets = Math.min(sets, 3);
      return { ...exercise, sets, reps };
    });

    if (data.location === "home") {
      exercises = exercises.map(exercise => ({
        ...exercise,
        name: homeAlternatives[exercise.name] || exercise.name
      }));
    }

    return exercises;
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

      if (guide.openVideo) {
        const video = create("video", "bmw-open-video");
        video.controls = true;
        video.preload = "none";
        video.playsInline = true;
        video.setAttribute("aria-label", videoTr("watch") + ": " + name);
        const source = create("source");
        source.src = "https://commons.wikimedia.org/wiki/Special:FilePath/" + encodeURIComponent(guide.openVideo.file);
        source.type = "video/webm";
        video.appendChild(source);
        content.appendChild(video);

        const attribution = create("p", "bmw-video-credit");
        attribution.appendChild(create("span", "", videoTr("credit") + ": "));
        const creator = create("a", "", guide.openVideo.author + " · Wikimedia Commons");
        creator.href = guide.openVideo.page;
        creator.target = "_blank";
        creator.rel = "noopener noreferrer";
        attribution.appendChild(creator);
        attribution.appendChild(create("span", "", " · "));
        const license = create("a", "", guide.openVideo.license);
        license.href = guide.openVideo.licenseUrl;
        license.target = "_blank";
        license.rel = "noopener noreferrer";
        attribution.appendChild(license);
        content.appendChild(attribution);
      } else {
        const videoSearch = new URL("https://commons.wikimedia.org/wiki/Special:MediaSearch");
        videoSearch.searchParams.set("type", "video");
        videoSearch.searchParams.set("search", name);
        const videoLink = create("a", "bmw-video-link", "▶ " + videoTr("browse"));
        videoLink.href = videoSearch.href;
        videoLink.target = "_blank";
        videoLink.rel = "noopener noreferrer";
        content.appendChild(videoLink);
      }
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

    const compact = document.getElementById("dashboardContent")?.hasAttribute("data-training-center");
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

    titleRow.appendChild(pills);

    addGuide(card, currentName);

    const choices = alternativesFor(
      currentName,
      profile?.location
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

    const split = splitFor(days, data.split);
    const schedule = Array(7).fill(null);

    split.forEach((type, index) => {
      const dayIndex = Math.floor(
        index * 7 / split.length
      );

      schedule[dayIndex] = {
        type,
        sessionIndex: index
      };
    });

    const grid = create("div", "bmw-grid");

    const picker = create("div", "training-week");
    picker.setAttribute("role", "group");
    picker.setAttribute("aria-label", "Weekly training schedule");
    const today = (new Date().getDay() + 6) % 7;

    if (compact) {
      const session = schedule[today];
      const summary = create("section", "training-workout-hero");
      summary.append(create("h2", "", "Today’s workout"));
      const sessionName = session ? (text.labels[session.type] || session.type) : text.rest;
      summary.append(create("p", "training-session-name", sessionName));
      const count = session ? exercisesFor(session.type, data).length : 0;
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
        button.setAttribute("aria-label", label + " · " + (session ? (text.labels[session.type] || session.type) : text.rest));
        button.type = "button";
        button.setAttribute("aria-pressed", String(dayIndex === selectedTrainingDay));
        const marker = create("small", "", session ? "◆" : "☾");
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
            text.labels[session.type] || session.type
          )
        );

        const workoutKey = [
          data.split || "auto",
          session.sessionIndex
        ].join(":");

        const exercises = exercisesFor(
          session.type,
          data
        );

        const lighter = dayIndex === today && dashboard.hasAttribute("data-training-center") && window.BodyModeTrainingLighter;
        exercises.forEach((exercise, index) => {
          const key = [
            data.split || "auto",
            session.sessionIndex,
            index
          ].join(":");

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
