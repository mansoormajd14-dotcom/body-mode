
/* BODY MODE — EXERCISE LIBRARY
   English / Arabic / Hebrew
*/

(() => {
  "use strict";

  const library = {};

  const T = (en, ar, he) => ({ en, ar, he });

  // Short, unmodified CC BY clips from Wikimedia Commons. The creator, file
  // page and license are shown with each player; unverified clips are never embedded.
  const openLicensedVideos = {
    "Bench Press": {
      file: "Bench_press_-_exercise_demonstration_video.webm",
      page: "https://commons.wikimedia.org/wiki/File:Bench_press_-_exercise_demonstration_video.webm",
      author: "FitnessScape",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "Bent-over Row": {
      file: "Bent-over_row_-_exercise_demonstration_video.webm",
      page: "https://commons.wikimedia.org/wiki/File:Bent-over_row_-_exercise_demonstration_video.webm",
      author: "FitnessScape",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "Deadlift": {
      file: "Deadlift_-_exercise_demonstration_video.webm",
      page: "https://commons.wikimedia.org/wiki/File:Deadlift_-_exercise_demonstration_video.webm",
      author: "FitnessScape",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "Pull-up": {
      file: "Pull-ups_-_exercise_demonstration_video.webm",
      page: "https://commons.wikimedia.org/wiki/File:Pull-ups_-_exercise_demonstration_video.webm",
      author: "FitnessScape",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "Squat": {
      file: "Squat_-_exercise_demonstration_video.webm",
      page: "https://commons.wikimedia.org/wiki/File:Squat_-_exercise_demonstration_video.webm",
      author: "FitnessScape",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "Shoulder Press": {
      file: "Shoulder_press_-_exercise_demonstration_video.webm",
      page: "https://commons.wikimedia.org/wiki/File:Shoulder_press_-_exercise_demonstration_video.webm",
      author: "FitnessScape",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "Biceps Curl": {
      file: "Video_of_EZ_Bar_Curl_and_Straight_Bar_Curl.webm",
      page: "https://commons.wikimedia.org/wiki/File:Video_of_EZ_Bar_Curl_and_Straight_Bar_Curl.webm",
      author: "Colossus Fitness",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    }
  };

  const openVideoAliases = {
    "Bodyweight Squat": "Squat",
    "Goblet Squat": "Squat",
    "Dumbbell Shoulder Press": "Shoulder Press"
  };

  function openVideoFor(name) {
    return openLicensedVideos[name] || openLicensedVideos[openVideoAliases[name]] || null;
  }

  // The detailed entries below are written in English, Arabic, and Hebrew.
  // These compact movement-family guides keep the coaching usable in every
  // language offered by the site without sending profile data to a translator.
  const localizedCoaching = {
    es: {
      muscles: { push: "Pecho y tríceps", pull: "Espalda y bíceps", legs: "Piernas y glúteos", hinge: "Glúteos e isquiotibiales", isolation: "Músculo objetivo", core: "Abdomen y zona media" },
      setup: "Colócate de forma estable y mantén el tronco firme.",
      start: { push: "Sujeta el peso a la altura del pecho.", pull: "Sujeta el agarre y deja los hombros relajados.", legs: "Apoya los pies firmes y alinea las rodillas con ellos.", hinge: "Flexiona ligeramente las rodillas y lleva la cadera hacia atrás.", isolation: "Ajusta el cuerpo y mantén los codos controlados.", core: "Alinea cabeza, espalda y cadera." },
      move: { push: "Empuja el peso con control y vuelve despacio.", pull: "Lleva los codos hacia atrás y regresa lentamente.", legs: "Baja hasta donde mantengas buena postura y vuelve a subir.", hinge: "Lleva la cadera hacia delante para volver a la posición inicial.", isolation: "Mueve solo la articulación necesaria, sin balancearte.", core: "Mantén la postura mientras respiras con normalidad." },
      mistakes: ["No uses impulso ni pierdas el control.", "Detente si sientes dolor agudo."]
    },
    fr: {
      muscles: { push: "Poitrine et triceps", pull: "Dos et biceps", legs: "Jambes et fessiers", hinge: "Fessiers et ischio-jambiers", isolation: "Muscle ciblé", core: "Abdominaux et sangle abdominale" },
      setup: "Installez-vous de façon stable et gardez le tronc gainé.",
      start: { push: "Tenez la charge au niveau de la poitrine.", pull: "Saisissez la poignée et gardez les épaules relâchées.", legs: "Ancrez les pieds et alignez les genoux avec eux.", hinge: "Pliez légèrement les genoux et reculez les hanches.", isolation: "Stabilisez le corps et gardez les coudes contrôlés.", core: "Alignez la tête, le dos et les hanches." },
      move: { push: "Poussez avec contrôle, puis revenez lentement.", pull: "Ramenez les coudes vers l’arrière, puis revenez doucement.", legs: "Descendez en gardant une bonne posture, puis remontez.", hinge: "Avancez les hanches pour revenir à la position de départ.", isolation: "Bougez seulement l’articulation utile, sans élan.", core: "Gardez la position en respirant normalement." },
      mistakes: ["Évitez l’élan et gardez le mouvement maîtrisé.", "Arrêtez en cas de douleur vive."]
    },
    de: {
      muscles: { push: "Brust und Trizeps", pull: "Rücken und Bizeps", legs: "Beine und Gesäß", hinge: "Gesäß und hintere Oberschenkel", isolation: "Zielmuskel", core: "Bauch- und Rumpfmuskulatur" },
      setup: "Nimm einen stabilen Stand ein und halte den Rumpf fest.",
      start: { push: "Halte das Gewicht auf Brusthöhe.", pull: "Greife den Griff und lasse die Schultern locker.", legs: "Stelle die Füße fest auf und richte die Knie daran aus.", hinge: "Beuge die Knie leicht und schiebe die Hüfte nach hinten.", isolation: "Stabilisiere den Körper und kontrolliere die Ellbogen.", core: "Halte Kopf, Rücken und Hüfte in einer Linie." },
      move: { push: "Drücke kontrolliert und führe das Gewicht langsam zurück.", pull: "Ziehe die Ellbogen nach hinten und kehre langsam zurück.", legs: "Gehe nur so tief, wie die Haltung stabil bleibt, dann richte dich auf.", hinge: "Schiebe die Hüfte nach vorn und kehre zum Start zurück.", isolation: "Bewege nur das nötige Gelenk und vermeide Schwung.", core: "Halte die Position und atme ruhig weiter." },
      mistakes: ["Vermeide Schwung und verliere nicht die Kontrolle.", "Bei stechendem Schmerz sofort stoppen."]
    },
    tr: {
      muscles: { push: "Göğüs ve arka kol", pull: "Sırt ve ön kol", legs: "Bacak ve kalça", hinge: "Kalça ve arka bacak", isolation: "Hedef kas", core: "Karın ve merkez bölge" },
      setup: "Dengeli bir pozisyon al ve gövdeni sabit tut.",
      start: { push: "Ağırlığı göğüs hizasında tut.", pull: "Tutuşu kavra ve omuzlarını rahat bırak.", legs: "Ayaklarını yere sağlam bas ve dizlerini ayaklarınla hizala.", hinge: "Dizlerini hafif bük ve kalçanı geriye gönder.", isolation: "Vücudunu sabitle ve dirseklerini kontrollü tut.", core: "Başını, sırtını ve kalçanı aynı hizada tut." },
      move: { push: "Ağırlığı kontrollü it ve yavaşça geri dön.", pull: "Dirseklerini geriye çek ve yavaşça başlangıca dön.", legs: "Duruşun bozulmadan inebildiğin kadar alçal, sonra yüksel.", hinge: "Başlangıca dönmek için kalçanı öne getir.", isolation: "Sallanma olmadan yalnızca gereken eklemi hareket ettir.", core: "Normal nefes alırken pozisyonu koru." },
      mistakes: ["Savrulma kullanma ve kontrolü kaybetme.", "Keskin ağrı hissedersen dur."]
    },
    pt: {
      muscles: { push: "Peito e tríceps", pull: "Costas e bíceps", legs: "Pernas e glúteos", hinge: "Glúteos e posteriores da coxa", isolation: "Músculo trabalhado", core: "Abdómen e core" },
      setup: "Fique numa posição estável e mantenha o tronco firme.",
      start: { push: "Segure o peso à altura do peito.", pull: "Segure a pega e mantenha os ombros relaxados.", legs: "Apoie bem os pés e alinhe os joelhos com eles.", hinge: "Flexione ligeiramente os joelhos e leve a anca para trás.", isolation: "Estabilize o corpo e controle os cotovelos.", core: "Alinhe a cabeça, as costas e a anca." },
      move: { push: "Empurre com controlo e regresse devagar.", pull: "Puxe os cotovelos para trás e regresse lentamente.", legs: "Desça mantendo uma boa postura e volte a subir.", hinge: "Leve a anca para a frente para regressar ao início.", isolation: "Mova apenas a articulação necessária, sem balanço.", core: "Mantenha a posição e respire normalmente." },
      mistakes: ["Evite balanço e mantenha o movimento controlado.", "Pare se sentir dor aguda."]
    },
    ru: {
      muscles: { push: "Грудь и трицепс", pull: "Спина и бицепс", legs: "Ноги и ягодицы", hinge: "Ягодицы и задняя поверхность бедра", isolation: "Целевая мышца", core: "Пресс и мышцы корпуса" },
      setup: "Займите устойчивое положение и напрягите корпус.",
      start: { push: "Держите вес на уровне груди.", pull: "Возьмитесь за рукоять и расслабьте плечи.", legs: "Упритесь стопами в пол и направьте колени по линии стоп.", hinge: "Слегка согните колени и отведите таз назад.", isolation: "Зафиксируйте корпус и контролируйте локти.", core: "Держите голову, спину и таз на одной линии." },
      move: { push: "Выжимайте вес подконтрольно и медленно возвращайтесь.", pull: "Отведите локти назад и плавно вернитесь.", legs: "Опускайтесь, сохраняя устойчивую технику, затем поднимайтесь.", hinge: "Подайте таз вперед и вернитесь в исходное положение.", isolation: "Двигайте только нужным суставом, без раскачивания.", core: "Сохраняйте положение и дышите спокойно." },
      mistakes: ["Не раскачивайтесь и не теряйте контроль.", "Остановитесь при резкой боли."]
    },
    it: {
      muscles: { push: "Petto e tricipiti", pull: "Schiena e bicipiti", legs: "Gambe e glutei", hinge: "Glutei e posteriori della coscia", isolation: "Muscolo coinvolto", core: "Addome e core" },
      setup: "Assumi una posizione stabile e mantieni il busto fermo.",
      start: { push: "Tieni il peso all’altezza del petto.", pull: "Afferra la presa e lascia le spalle rilassate.", legs: "Appoggia bene i piedi e allinea le ginocchia con essi.", hinge: "Piega leggermente le ginocchia e porta i fianchi indietro.", isolation: "Stabilizza il corpo e controlla i gomiti.", core: "Allinea testa, schiena e fianchi." },
      move: { push: "Spingi con controllo e torna lentamente.", pull: "Porta i gomiti indietro e ritorna con calma.", legs: "Scendi mantenendo una buona postura, poi risali.", hinge: "Porta i fianchi avanti per tornare alla posizione iniziale.", isolation: "Muovi solo l’articolazione necessaria, senza slancio.", core: "Mantieni la posizione e respira normalmente." },
      mistakes: ["Evita lo slancio e mantieni il controllo.", "Fermati se senti dolore acuto."]
    }
  };

  function movementFamily(name) {
    const value = String(name || "").toLowerCase();
    if (/plank|dead bug|bird dog/.test(value)) return "core";
    if (/romanian|deadlift|hip hinge/.test(value)) return "hinge";
    if (/squat|leg press|lunge|leg extension|leg curl|wall sit/.test(value)) return "legs";
    if (/pulldown|pull-up|pull up|row|backpack row/.test(value)) return "pull";
    if (/curl|raise|fly|pushdown|extension|calf/.test(value)) return "isolation";
    return "push";
  }

  function genericGuide(item, code, name) {
    const words = localizedCoaching[code];
    if (!words) return null;
    const family = movementFamily(name);
    return {
      muscles: words.muscles[family],
      steps: [words.setup, words.start[family], words.move[family]],
      mistakes: words.mistakes,
      video: item.video || "",
      openVideo: openVideoFor(name)
    };
  }

  function add(name, muscles, steps, mistakes, video = "") {
    library[name] = {
      muscles,
      steps,
      mistakes,
      video
    };
  }

  // CHEST

  add(
    "Bench Press",
    T("Chest, triceps, front shoulders", "الصدر، الترايسبس، الكتف الأمامي", "חזה, יד אחורית, כתף קדמית"),
    [
      T("Lie on the bench with feet planted.", "استلقِ على البنش وثبّت رجليك على الأرض.", "שכב על הספסל עם רגליים יציבות."),
      T("Keep your shoulder blades stable.", "ثبّت لوحي كتافك على البنش.", "שמור על השכמות יציבות."),
      T("Lower the bar toward your chest.", "نزّل البار باتجاه صدرك بتحكّم.", "הורד את המוט לכיוון החזה."),
      T("Press upward smoothly.", "ادفع البار لفوق بحركة ثابتة.", "דחוף את המוט למעלה בשליטה.")
    ],
    [
      T("Bouncing the bar.", "تنطيط البار عن الصدر.", "הקפצת המוט."),
      T("Lifting the hips.", "رفع الحوض عن البنش.", "הרמת האגן."),
      T("Using excessive weight.", "استخدام وزن أكبر من قدرتك.", "שימוש במשקל כבד מדי.")
    ]
  );

  add(
    "Dumbbell Bench Press",
    T("Chest, triceps, shoulders", "الصدر، الترايسبس، الأكتاف", "חזה, יד אחורית, כתפיים"),
    [
      T("Lie on a bench holding dumbbells.", "استلقِ على البنش وامسك الدمبلز.", "שכב על ספסל עם משקולות יד."),
      T("Keep your feet planted.", "ثبّت رجليك على الأرض.", "שמור על רגליים יציבות."),
      T("Lower the dumbbells beside your chest.", "نزّل الدمبلز لجوانب صدرك.", "הורד את המשקולות לצדי החזה."),
      T("Press upward with control.", "ادفع الدمبلز لفوق بتحكّم.", "דחוף את המשקולות למעלה בשליטה.")
    ],
    [
      T("Lowering too far without control.", "تنزيل الدمبلز أكثر من قدرتك.", "הורדה עמוקה מדי ללא שליטה."),
      T("Colliding the dumbbells.", "ضرب الدمبلز ببعض فوق.", "התנגשות המשקולות למעלה.")
    ]
  );

  add(
    "Chest Press",
    T("Chest, triceps, shoulders", "الصدر، الترايسبس، الأكتاف", "חזה, יד אחורית, כתפיים"),
    [
      T("Adjust the seat to chest height.", "اضبط الكرسي بحيث المقابض بمستوى صدرك.", "כוון את המושב לגובה החזה."),
      T("Keep your back against the pad.", "خلّي ظهرك ثابت على المسند.", "שמור על הגב צמוד למשענת."),
      T("Push the handles forward.", "ادفع المقابض لقدّام.", "דחוף את הידיות קדימה."),
      T("Return slowly.", "ارجع ببطء.", "חזור לאט.")
    ],
    [
      T("Lifting your back.", "رفع ظهرك عن المسند.", "הרמת הגב מהמשענת."),
      T("Using momentum.", "الدفع باندفاع الجسم.", "שימוש בתנופה.")
    ]
  );

  add(
    "Push-ups",
    T("Chest, triceps, shoulders, core", "الصدر، الترايسبس، الأكتاف، البطن", "חזה, יד אחורית, כתפיים, ליבה"),
    [
      T("Place hands slightly wider than shoulders.", "حط إيديك أوسع شوي من كتافك.", "מקם ידיים מעט רחב מהכתפיים."),
      T("Keep your body straight.", "خلّي جسمك بخط مستقيم.", "שמור על גוף ישר."),
      T("Lower your chest toward the floor.", "نزّل صدرك باتجاه الأرض.", "הורד את החזה לכיוון הרצפה."),
      T("Push back up.", "ادفع جسمك لفوق.", "דחוף את הגוף למעלה.")
    ],
    [
      T("Dropping the hips.", "تنزيل الحوض لتحت.", "שקיעת האגן."),
      T("Flaring elbows excessively.", "فتح الكواع كثير.", "פתיחת מרפקים מוגזמת.")
    ]
  );

  add(
    "Incline Dumbbell Press",
    T("Upper chest, triceps, shoulders", "أعلى الصدر، الترايسبس، الأكتاف", "חזה עליון, יד אחורית, כתפיים"),
    [
      T("Set the bench to a moderate incline.", "ارفع البنش لميلان متوسط.", "כוון את הספסל לשיפוע מתון."),
      T("Hold dumbbells beside your upper chest.", "امسك الدمبلز جنب أعلى صدرك.", "החזק משקולות ליד החזה העליון."),
      T("Press upward.", "ادفع الدمبلز لفوق.", "דחוף למעלה."),
      T("Lower with control.", "نزّل ببطء وتحكّم.", "הורד בשליטה.")
    ],
    [
      T("Using an excessively steep incline.", "رفع البنش بزاوية عالية زيادة.", "שיפוע תלול מדי."),
      T("Bouncing the weights.", "رفع الوزن باندفاع.", "הקפצת המשקולות.")
    ]
  );

  add(
    "Incline Bench Press",
    T("Upper chest, triceps, shoulders", "أعلى الصدر، الترايسبس، الأكتاف", "חזה עליון, יד אחורית, כתפיים"),
    [
      T("Set the bench to a moderate incline.", "اضبط البنش على ميلان متوسط.", "כוון את הספסל לשיפוע מתון."),
      T("Grip the bar securely.", "امسك البار بثبات.", "אחוז במוט בבטחה."),
      T("Lower toward your upper chest.", "نزّل البار باتجاه أعلى الصدر.", "הורד לכיוון החזה העליון."),
      T("Press upward smoothly.", "ادفع البار لفوق بتحكّم.", "דחוף למעלה בשליטה.")
    ],
    [
      T("Bouncing the bar.", "تنطيط البار.", "הקפצת המוט."),
      T("Lifting the hips.", "رفع الحوض عن البنش.", "הרמת האגן.")
    ]
  );

  add(
    "Incline Chest Press",
    T("Upper chest, triceps", "أعلى الصدر، الترايسبس", "חזה עליון, יד אחורית"),
    [
      T("Adjust the machine seat.", "اضبط كرسي الجهاز.", "כוון את מושב המכשיר."),
      T("Keep your back supported.", "ثبّت ظهرك على المسند.", "שמור על הגב נתמך."),
      T("Push the handles forward.", "ادفع المقابض لقدّام.", "דחוף את הידיות קדימה."),
      T("Return slowly.", "ارجع ببطء.", "חזור לאט.")
    ],
    [
      T("Using momentum.", "استخدام الاندفاع.", "שימוש בתנופה."),
      T("Lifting your shoulders excessively.", "رفع الكتاف بشكل زائد.", "הרמת כתפיים מוגזמת.")
    ]
  );

  add(
    "Incline Push-ups",
    T("Chest, triceps, shoulders", "الصدر، الترايسبس، الأكتاف", "חזה, יד אחורית, כתפיים"),
    [
      T("Place hands on a stable elevated surface.", "حط إيديك على سطح مرتفع وثابت.", "הנח ידיים על משטח מוגבה ויציב."),
      T("Keep your body straight.", "خلّي جسمك مستقيم.", "שמור על גוף ישר."),
      T("Lower your chest toward the surface.", "نزّل صدرك باتجاه السطح.", "הורד את החזה לכיוון המשטח."),
      T("Push back up.", "ادفع لفوق.", "דחוף למעלה.")
    ],
    [
      T("Using an unstable surface.", "استخدام سطح مش ثابت.", "שימוש במשטח לא יציב."),
      T("Dropping the hips.", "تنزيل الحوض.", "שקיעת האגן.")
    ]
  );

  // BACK

  add(
    "Lat Pulldown",
    T("Lats, upper back, biceps", "الظهر الجانبي، أعلى الظهر، البايسبس", "רחב גבי, גב עליון, יד קדמית"),
    [
      T("Sit securely and grip the bar.", "اقعد بثبات وامسك البار.", "שב ביציבות ואחוז במוט."),
      T("Pull toward your upper chest.", "اسحب البار باتجاه أعلى صدرك.", "משוך לכיוון החזה העליון."),
      T("Keep your torso stable.", "خلّي جسمك ثابت.", "שמור על גוף יציב."),
      T("Return slowly.", "ارجع لفوق ببطء.", "חזור לאט.")
    ],
    [
      T("Pulling behind the neck.", "سحب البار خلف الرقبة.", "משיכה מאחורי הצוואר."),
      T("Swinging excessively.", "ترجيح الجسم كثير.", "נדנוד מוגזם.")
    ]
  );

  add(
    "Assisted Pull-up",
    T("Lats, upper back, biceps", "الظهر الجانبي، أعلى الظهر، البايسبس", "רחב גבי, גב עליון, יד קדמית"),
    [
      T("Set the assistance level.", "اضبط مستوى المساعدة بالجهاز.", "כוון את רמת הסיוע."),
      T("Grip the handles securely.", "امسك المقابض بثبات.", "אחוז בידיות בבטחה."),
      T("Pull your chest upward.", "اسحب صدرك لفوق.", "משוך את החזה למעלה."),
      T("Lower slowly.", "انزل ببطء.", "רד לאט.")
    ],
    [
      T("Swinging the legs.", "ترجيح الرجلين.", "נדנוד הרגליים."),
      T("Dropping suddenly.", "النزول بشكل مفاجئ.", "ירידה פתאומית.")
    ]
  );

  add(
    "Pull-up",
    T("Lats, biceps, upper back", "الظهر الجانبي، البايسبس، أعلى الظهر", "רחב גבי, יד קדמית, גב עליון"),
    [
      T("Hang from a secure pull-up bar.", "تعلّق على بار ثابت.", "היתלה על מתח יציב."),
      T("Brace your core.", "شدّ عضلات بطنك.", "כווץ את שרירי הליבה."),
      T("Pull your body upward.", "اسحب جسمك لفوق.", "משוך את הגוף למעלה."),
      T("Lower under control.", "انزل بتحكّم.", "רד בשליטה.")
    ],
    [
      T("Swinging excessively.", "ترجيح الجسم كثير.", "נדנוד מוגזם."),
      T("Using an uncontrolled descent.", "النزول بدون تحكّم.", "ירידה ללא שליטה.")
    ]
  );

  add(
    "Band Pulldown",
    T("Lats, upper back", "الظهر الجانبي، أعلى الظهر", "רחב גבי, גב עליון"),
    [
      T("Anchor the resistance band securely overhead.", "ثبّت حبل المقاومة فوق بشكل آمن.", "עגן גומייה בבטחה מעל הראש."),
      T("Grip the band with both hands.", "امسك الحبل بإيديك.", "אחוז בגומייה בשתי ידיים."),
      T("Pull toward your upper chest.", "اسحب باتجاه أعلى صدرك.", "משוך לכיוון החזה העליון."),
      T("Return slowly.", "ارجع ببطء.", "חזור לאט.")
    ],
    [
      T("Using an insecure anchor.", "تثبيت الحبل بمكان مش آمن.", "עיגון לא בטוח."),
      T("Jerking the band.", "سحب الحبل فجأة.", "משיכה חדה של הגומייה.")
    ]
  );

  add(
    "Seated Row",
    T("Middle back, lats, biceps", "منتصف الظهر، الظهر الجانبي، البايسبس", "גב אמצעי, רחב גבי, יד קדמית"),
    [
      T("Sit with your feet supported.", "اقعد وثبّت رجليك.", "שב עם רגליים נתמכות."),
      T("Pull the handle toward your lower ribs.", "اسحب المقبض باتجاه أسفل القفص الصدري.", "משוך את הידית לצלעות התחתונות."),
      T("Keep your torso stable.", "خلّي ظهرك ثابت.", "שמור על גוף יציב."),
      T("Extend your arms slowly.", "مدّ إيديك ببطء.", "יישר את הידיים לאט.")
    ],
    [
      T("Jerking your torso.", "سحب الوزن باندفاع الظهر.", "משיכה חדה עם הגוף."),
      T("Rounding excessively.", "تقويس الظهر بشكل زائد.", "עיגול מוגזם של הגב.")
    ]
  );

  add(
    "Chest Supported Row",
    T("Middle back, lats, biceps", "منتصف الظهر، الظهر الجانبي، البايسبس", "גב אמצעי, רחב גבי, יד קדמית"),
    [
      T("Rest your chest against the pad.", "ثبّت صدرك على المسند.", "הצמד את החזה למשענת."),
      T("Pull the handles toward your ribs.", "اسحب المقابض باتجاه أضلاعك.", "משוך את הידיות לכיוון הצלעות."),
      T("Squeeze your shoulder blades gently.", "قرّب لوحي كتافك من بعض.", "קרב בעדינות את השכמות."),
      T("Lower slowly.", "نزّل الوزن ببطء.", "הורד לאט.")
    ],
    [
      T("Lifting your chest off the pad.", "رفع صدرك عن المسند.", "הרמת החזה מהמשענת."),
      T("Using momentum.", "استخدام الاندفاع.", "שימוש בתנופה.")
    ]
  );

  add(
    "One Arm Dumbbell Row",
    T("Lats, middle back, biceps", "الظهر الجانبي، منتصف الظهر، البايسبس", "רחב גבי, גב אמצעי, יד קדמית"),
    [
      T("Support one hand on a stable bench.", "اسند إيدك على بنش ثابت.", "תמוך ביד אחת על ספסל יציב."),
      T("Keep your back neutral.", "خلّي ظهرك بوضعية مستقرة.", "שמור על גב ניטרלי."),
      T("Pull the dumbbell toward your hip.", "اسحب الدمبل باتجاه حوضك.", "משוך את המשקולת לכיוון האגן."),
      T("Lower slowly.", "نزّل ببطء.", "הורד לאט.")
    ],
    [
      T("Twisting the torso excessively.", "لفّ الجسم بشكل زائد.", "סיבוב מוגזם של הגוף."),
      T("Jerking the weight.", "سحب الوزن باندفاع.", "משיכת המשקל בתנופה.")
    ]
  );

  add(
    "Backpack Row",
    T("Back, biceps", "الظهر، البايسبس", "גב, יד קדמית"),
    [
      T("Hold a securely closed backpack.", "امسك شنطة مسكّرة منيح.", "החזק תיק סגור היטב."),
      T("Hinge at your hips with a neutral back.", "ميل من الحوض مع تثبيت الظهر.", "התכופף מהאגן עם גב ניטרלי."),
      T("Pull the backpack toward your torso.", "اسحب الشنطة باتجاه جسمك.", "משוך את התיק לכיוון הגוף."),
      T("Lower slowly.", "نزّل ببطء.", "הורד לאט.")
    ],
    [
      T("Using a loose or damaged backpack.", "استخدام شنطة ضعيفة أو مفتوحة.", "שימוש בתיק רופף או פגום."),
      T("Rounding the back excessively.", "تقويس الظهر كثير.", "עיגול מוגזם של הגב.")
    ]
  );

  // LEGS

  add(
    "Squat / Leg Press",
    T("Quadriceps, glutes", "الفخذ الأمامي، المؤخرة", "ארבע ראשי, ישבן"),
    [
      T("Choose a squat or leg press variation.", "اختار السكوات أو جهاز الليج برس.", "בחר סקוואט או לחיצת רגליים."),
      T("Keep your knees aligned with your feet.", "خلّي ركبك باتجاه أصابع رجليك.", "שמור על ברכיים בכיוון כפות הרגליים."),
      T("Lower with control.", "انزل بتحكّم.", "רד בשליטה."),
      T("Push back to the starting position.", "ادفع وارجع لوضعية البداية.", "דחוף חזרה למצב ההתחלה.")
    ],
    [
      T("Using an uncontrolled range.", "النزول بدون تحكّم.", "טווח תנועה לא מבוקר."),
      T("Allowing knees to collapse inward.", "دخول الركب لجوا بشكل زائد.", "קריסת הברכיים פנימה.")
    ]
  );

  add(
    "Leg Press",
    T("Quadriceps, glutes", "الفخذ الأمامي، المؤخرة", "ארבע ראשי, ישבן"),
    [
      T("Sit with your back against the pad.", "اقعد وثبّت ظهرك على المسند.", "שב עם גב צמוד למשענת."),
      T("Place your feet on the platform.", "حط رجليك على المنصة.", "הנח את הרגליים על המשטח."),
      T("Lower the platform with control.", "نزّل الوزن بتحكّم.", "הורד את המשקל בשליטה."),
      T("Push through your feet without locking hard.", "ادفع برجليك بدون ما تقفل الركب بعنف.", "דחוף דרך הרגליים ללא נעילה חזקה.")
    ],
    [
      T("Lifting your hips off the seat.", "رفع الحوض عن الكرسي.", "הרמת האגן מהמושב."),
      T("Lowering farther than your mobility allows.", "النزول أكثر من مرونتك.", "ירידה מעבר לטווח הנוח.")
    ]
  );

  add(
    "Goblet Squat",
    T("Quadriceps, glutes, core", "الفخذ الأمامي، المؤخرة، البطن", "ארבע ראשי, ישבן, ליבה"),
    [
      T("Hold a dumbbell close to your chest.", "امسك دمبل قريب من صدرك.", "החזק משקולת ליד החזה."),
      T("Keep your feet comfortably apart.", "افتح رجليك بمسافة مريحة.", "עמוד בפישוק נוח."),
      T("Squat down with control.", "انزل سكوات بتحكّم.", "רד לסקוואט בשליטה."),
      T("Stand up by pushing through your feet.", "اطلع لفوق بالدفع من رجليك.", "קום בדחיפה דרך כפות הרגליים.")
    ],
    [
      T("Rounding the back excessively.", "تقويس الظهر كثير.", "עיגול מוגזם של הגב."),
      T("Lifting your heels.", "رفع الكعبين عن الأرض.", "הרמת העקבים.")
    ]
  );

  add(
    "Bodyweight Squat",
    T("Quadriceps, glutes", "الفخذ الأمامي، المؤخرة", "ארבע ראשי, ישבן"),
    [
      T("Stand with feet comfortably apart.", "وقف وافتح رجليك بمسافة مريحة.", "עמוד בפישוק נוח."),
      T("Bend your knees and hips.", "اثنِ الركب والحوض.", "כופף ברכיים ואגן."),
      T("Lower as far as comfortable.", "انزل لقد ما بتقدر براحة.", "רד לטווח נוח."),
      T("Stand back up.", "ارجع وقف.", "חזור לעמידה.")
    ],
    [
      T("Lifting the heels.", "رفع الكعبين.", "הרמת העקבים."),
      T("Losing balance.", "فقدان التوازن.", "איבוד שיווי משקל.")
    ]
  );

  add(
    "Romanian Deadlift",
    T("Hamstrings, glutes, back stabilizers", "الفخذ الخلفي، المؤخرة، مثبتات الظهر", "ירך אחורית, ישבן, מייצבי גב"),
    [
      T("Hold the weight close to your thighs.", "امسك الوزن قريب من فخادك.", "החזק את המשקל קרוב לירכיים."),
      T("Keep a slight bend in your knees.", "اثنِ ركبك شوي.", "שמור על כיפוף קל בברכיים."),
      T("Push your hips backward.", "ارجع بحوضك لورا.", "דחוף את האגן לאחור."),
      T("Stand up by moving your hips forward.", "ارجع وقف بدفع الحوض لقدّام.", "קום בדחיפת האגן קדימה.")
    ],
    [
      T("Rounding the back excessively.", "تقويس الظهر بشكل زائد.", "עיגול מוגזם של הגב."),
      T("Moving the weight far from your legs.", "إبعاد الوزن كثير عن الرجلين.", "הרחקת המשקל מהרגליים.")
    ]
  );

  add(
    "Dumbbell Romanian Deadlift",
    T("Hamstrings, glutes", "الفخذ الخلفي، المؤخرة", "ירך אחורית, ישבן"),
    [
      T("Hold dumbbells beside your thighs.", "امسك الدمبلز جنب فخادك.", "החזק משקולות ליד הירכיים."),
      T("Keep your knees slightly bent.", "اثنِ ركبك شوي.", "כופף מעט את הברכיים."),
      T("Push your hips backward while lowering.", "ارجع بحوضك لورا وإنت بتنزل.", "דחוף את האגן לאחור בזמן הירידה."),
      T("Stand tall with control.", "ارجع وقف بتحكّم.", "חזור לעמידה בשליטה.")
    ],
    [
      T("Rounding the back.", "تقويس الظهر.", "עיגול הגב."),
      T("Turning the movement into a squat.", "تحويل الحركة لسكوات.", "הפיכת התנועה לסקוואט.")
    ]
  );

  add(
    "Backpack Romanian Deadlift",
    T("Hamstrings, glutes", "الفخذ الخلفي، المؤخرة", "ירך אחורית, ישבן"),
    [
      T("Hold a securely closed backpack.", "امسك شنطة مسكّرة وثابتة.", "החזק תיק סגור היטב."),
      T("Keep your knees slightly bent.", "اثنِ ركبك شوي.", "כופף מעט את הברכיים."),
      T("Move your hips backward.", "ارجع بحوضك لورا.", "דחוף את האגן לאחור."),
      T("Stand back up.", "ارجع وقف.", "חזור לעמידה.")
    ],
    [
      T("Using an unstable load.", "استخدام شنطة وزنها مش ثابت.", "שימוש במשקל לא יציב."),
      T("Rounding the back.", "تقويس الظهر.", "עיגול הגב.")
    ]
  );

  add(
    "Leg Curl",
    T("Hamstrings", "الفخذ الخلفي", "ירך אחורית"),
    [
      T("Adjust the machine to your body.", "اضبط الجهاز حسب جسمك.", "כוון את המכשיר לגופך."),
      T("Keep your hips stable.", "ثبّت حوضك.", "שמור על אגן יציב."),
      T("Bend your knees against resistance.", "اثنِ ركبك ضد المقاومة.", "כופף את הברכיים כנגד ההתנגדות."),
      T("Return slowly.", "ارجع ببطء.", "חזור לאט.")
    ],
    [
      T("Lifting the hips.", "رفع الحوض.", "הרמת האגן."),
      T("Using momentum.", "استخدام الاندفاع.", "שימוש בתנופה.")
    ]
  );

  add(
    "Seated Leg Curl",
    T("Hamstrings", "الفخذ الخلفي", "ירך אחורית"),
    [
      T("Adjust the seat and leg pads.", "اضبط الكرسي ومساند الرجلين.", "כוון את המושב והרפידות."),
      T("Keep your back supported.", "ثبّت ظهرك.", "שמור על הגב נתמך."),
      T("Bend your knees to move the pad.", "اثنِ ركبك لتحريك الوزن.", "כופף את הברכיים להזזת המשקל."),
      T("Return slowly.", "ارجع ببطء.", "חזור לאט.")
    ],
    [
      T("Lifting off the seat.", "رفع الجسم عن الكرسي.", "התרוממות מהמושב."),
      T("Moving too quickly.", "الحركة بسرعة زيادة.", "תנועה מהירה מדי.")
    ]
  );

  add(
    "Sliding Leg Curl",
    T("Hamstrings, glutes", "الفخذ الخلفي، المؤخرة", "ירך אחורית, ישבן"),
    [
      T("Lie on your back with heels on sliders.", "استلقِ على ظهرك وحط كعابك على سطح قابل للانزلاق.", "שכב על הגב עם עקבים על משטחי החלקה."),
      T("Lift your hips.", "ارفع حوضك.", "הרם את האגן."),
      T("Slide your heels toward your body.", "اسحب كعابك باتجاه جسمك.", "החלק את העקבים לכיוון הגוף."),
      T("Extend slowly.", "مدّ رجليك ببطء.", "יישר את הרגליים לאט.")
    ],
    [
      T("Dropping the hips.", "تنزيل الحوض.", "שקיעת האגן."),
      T("Sliding too quickly.", "الانزلاق بسرعة.", "החלקה מהירה מדי.")
    ]
  );

  add(
    "Leg Extension",
    T("Quadriceps", "الفخذ الأمامي", "ארבע ראשי"),
    [
      T("Adjust the machine to your leg length.", "اضبط الجهاز حسب طول رجليك.", "כוון את המכשיר לאורך הרגליים."),
      T("Keep your back supported.", "ثبّت ظهرك.", "שמור על הגב נתמך."),
      T("Extend your knees smoothly.", "مدّ ركبك بتحكّم.", "יישר את הברכיים בשליטה."),
      T("Lower slowly.", "نزّل الوزن ببطء.", "הורד לאט.")
    ],
    [
      T("Kicking the weight.", "ركل الوزن باندفاع.", "בעיטה במשקל."),
      T("Using excessive weight.", "استخدام وزن ثقيل زيادة.", "משקל כבד מדי.")
    ]
  );

  add(
    "Single Leg Extension",
    T("Quadriceps", "الفخذ الأمامي", "ארבע ראשי"),
    [
      T("Adjust the leg extension machine.", "اضبط جهاز الليج إكستنشن.", "כוון את מכשיר פשיטת הברך."),
      T("Use one leg at a time.", "اشتغل برجل واحدة كل مرة.", "עבוד עם רגל אחת בכל פעם."),
      T("Extend the knee smoothly.", "مدّ الركبة بتحكّم.", "יישר את הברך בשליטה."),
      T("Lower slowly.", "نزّل ببطء.", "הורד לאט.")
    ],
    [
      T("Twisting the hips.", "لفّ الحوض.", "סיבוב האגן."),
      T("Using momentum.", "استخدام الاندفاع.", "שימוש בתנופה.")
    ]
  );

  add(
    "Wall Sit",
    T("Quadriceps, glutes", "الفخذ الأمامي، المؤخرة", "ארבע ראשי, ישבן"),
    [
      T("Place your back against a wall.", "اسند ظهرك على الحيط.", "הצמד את הגב לקיר."),
      T("Slide down into a comfortable seated position.", "انزل لوضعية قعدة مريحة.", "החלק למצב ישיבה נוח."),
      T("Keep your feet planted.", "ثبّت رجليك.", "שמור על כפות רגליים יציבות."),
      T("Hold the position.", "اثبت بهاي الوضعية.", "החזק את התנוחה.")
    ],
    [
      T("Holding your breath.", "حبس النفس.", "עצירת נשימה."),
      T("Forcing a painful knee angle.", "إجبار الركبة على زاوية بتوجع.", "כפיית זווית ברך כואבת.")
    ]
  );

  add(
    "Calf Raise",
    T("Calves", "عضلات السمانة", "שרירי התאומים"),
    [
      T("Stand with your feet supported.", "وقف وثبّت رجليك.", "עמוד עם רגליים יציבות."),
      T("Raise your heels.", "ارفع كعابك.", "הרם את העקבים."),
      T("Pause briefly at the top.", "اثبت شوي فوق.", "עצור לרגע למעלה."),
      T("Lower slowly.", "انزل ببطء.", "רד לאט.")
    ],
    [
      T("Bouncing rapidly.", "النط بسرعة.", "קפיצות מהירות."),
      T("Using an uncontrolled range.", "الحركة بدون تحكّم.", "טווח תנועה לא מבוקר.")
    ]
  );

  add(
    "Standing Calf Raise",
    T("Calves", "عضلات السمانة", "שרירי התאומים"),
    [
      T("Stand upright with support if needed.", "وقف مستقيم واستند إذا احتجت.", "עמוד זקוף עם תמיכה במידת הצורך."),
      T("Raise your heels.", "ارفع كعابك.", "הרם את העקבים."),
      T("Pause briefly.", "اثبت شوي.", "עצור לרגע."),
      T("Lower slowly.", "انزل ببطء.", "רד לאט.")
    ],
    [
      T("Bouncing.", "النط بدون تحكّم.", "קפיצות ללא שליטה."),
      T("Rolling the ankles excessively.", "ميلان الكاحل بشكل زائد.", "גלגול מוגזם של הקרסוליים.")
    ]
  );

  add(
    "Seated Calf Raise",
    T("Calves", "عضلات السمانة", "שרירי התאומים"),
    [
      T("Sit with the pad positioned over your thighs.", "اقعد وخلي المسند فوق فخادك.", "שב כשהרפידה מעל הירכיים."),
      T("Raise your heels.", "ارفع كعابك.", "הרם את העקבים."),
      T("Pause briefly.", "اثبت شوي.", "עצור לרגע."),
      T("Lower slowly.", "نزّل ببطء.", "הורד לאט.")
    ],
    [
      T("Using momentum.", "استخدام الاندفاع.", "שימוש בתנופה."),
      T("Moving too quickly.", "الحركة بسرعة زيادة.", "תנועה מהירה מדי.")
    ]
  );

  // SHOULDERS

  add(
    "Shoulder Press",
    T("Shoulders, triceps", "الأكتاف، الترايسبس", "כתפיים, יד אחורית"),
    [
      T("Start with the weight at shoulder height.", "ابدأ والوزن بمستوى كتافك.", "התחל עם המשקל בגובה הכתפיים."),
      T("Brace your core.", "شدّ بطنك.", "כווץ את שרירי הליבה."),
      T("Press overhead.", "ادفع الوزن لفوق.", "דחוף מעל הראש."),
      T("Lower slowly.", "نزّل ببطء.", "הורד לאט.")
    ],
    [
      T("Arching the lower back excessively.", "تقويس أسفل الظهر كثير.", "הקשתת יתר בגב התחתון."),
      T("Using momentum.", "استخدام الاندفاع.", "שימוש בתנופה.")
    ]
  );

  add(
    "Dumbbell Shoulder Press",
    T("Shoulders, triceps", "الأكتاف، الترايسبس", "כתפיים, יד אחורית"),
    [
      T("Hold dumbbells near shoulder height.", "امسك الدمبلز بمستوى كتافك.", "החזק משקולות בגובה הכתפיים."),
      T("Keep your torso stable.", "خلّي جسمك ثابت.", "שמור על גוף יציב."),
      T("Press overhead.", "ادفع لفوق.", "דחוף מעל הראש."),
      T("Lower slowly.", "نزّل ببطء.", "הורד לאט.")
    ],
    [
      T("Overarching the back.", "تقويس الظهر كثير.", "הקשתת יתר של הגב."),
      T("Using excessive weight.", "وزن ثقيل زيادة.", "משקל כבד מדי.")
    ]
  );

  add(
    "Machine Shoulder Press",
    T("Shoulders, triceps", "الأكتاف، الترايسبس", "כתפיים, יד אחורית"),
    [
      T("Adjust the seat and handles.", "اضبط الكرسي والمقابض.", "כוון את המושב והידיות."),
      T("Keep your back supported.", "ثبّت ظهرك.", "שמור על הגב נתמך."),
      T("Press upward.", "ادفع لفوق.", "דחוף למעלה."),
      T("Lower slowly.", "نزّل ببطء.", "הורד לאט.")
    ],
    [
      T("Lifting off the seat.", "رفع جسمك عن الكرسي.", "התרוממות מהמושב."),
      T("Using momentum.", "استخدام الاندفاع.", "שימוש בתנופה.")
    ]
  );

  add(
    "Pike Push-ups",
    T("Shoulders, triceps", "الأكتاف، الترايسبس", "כתפיים, יד אחורית"),
    [
      T("Start in an inverted V position.", "ابدأ بوضعية جسمك فيها مثل حرف V مقلوب.", "התחל בתנוחת V הפוכה."),
      T("Keep your hands firmly planted.", "ثبّت إيديك على الأرض.", "הצמד את הידיים לרצפה."),
      T("Lower your head toward the floor.", "نزّل راسك باتجاه الأرض بتحكّم.", "הורד את הראש לכיוון הרצפה בשליטה."),
      T("Push back up.", "ادفع جسمك لفوق.", "דחוף למעלה.")
    ],
    [
      T("Dropping the head suddenly.", "تنزيل الراس فجأة.", "הורדת הראש בפתאומיות."),
      T("Losing shoulder control.", "فقدان التحكم بالكتاف.", "איבוד שליטה בכתפיים.")
    ]
  );

  add(
    "Lateral Raise",
    T("Side shoulders", "الكتف الجانبي", "כתף צידית"),
    [
      T("Hold dumbbells beside your thighs.", "امسك الدمبلز جنب فخادك.", "החזק משקולות ליד הירכיים."),
      T("Keep your elbows slightly bent.", "اثنِ كواعك شوي.", "כופף מעט את המרפקים."),
      T("Raise your arms to around shoulder height.", "ارفع إيديك لجنبك لحد مستوى الكتف تقريبًا.", "הרם את הידיים לצדדים עד גובה הכתפיים."),
      T("Lower slowly.", "نزّل ببطء.", "הורד לאט.")
    ],
    [
      T("Swinging the torso.", "ترجيح الجسم.", "נדנוד הגוף."),
      T("Shrugging excessively.", "رفع الكتاف لفوق كثير.", "הרמת כתפיים מוגזמת.")
    ]
  );

  add(
    "Cable Lateral Raise",
    T("Side shoulders", "الكتف الجانبي", "כתף צידית"),
    [
      T("Set the cable pulley low.", "اضبط الكيبل على مستوى منخفض.", "כוון את הכבל לגובה נמוך."),
      T("Hold the handle at your side.", "امسك المقبض جنب جسمك.", "החזק את הידית לצד הגוף."),
      T("Raise your arm outward.", "ارفع إيدك لجنبك.", "הרם את היד הצידה."),
      T("Lower slowly.", "نزّل ببطء.", "הורד לאט.")
    ],
    [
      T("Twisting the torso.", "لفّ الجسم.", "סיבוב הגוף."),
      T("Using momentum.", "استخدام الاندفاع.", "שימוש בתנופה.")
    ]
  );

  add(
    "Water Bottle Lateral Raise",
    T("Side shoulders", "الكتف الجانبي", "כתף צידית"),
    [
      T("Hold securely closed water bottles.", "امسك قناني مي مسكّرة منيح.", "החזק בקבוקי מים סגורים היטב."),
      T("Keep your elbows slightly bent.", "اثنِ كواعك شوي.", "כופף מעט את המרפקים."),
      T("Raise your arms to the sides.", "ارفع إيديك لجنبك.", "הרם את הידיים לצדדים."),
      T("Lower slowly.", "نزّل ببطء.", "הורד לאט.")
    ],
    [
      T("Swinging the bottles.", "ترجيح القناني.", "הנפת הבקבוקים."),
      T("Using bottles that are difficult to grip.", "استخدام قناني صعب تمسكها.", "שימוש בבקבוקים שקשה לאחוז בהם.")
    ]
  );

  add(
    "Rear Delt Fly",
    T("Rear shoulders, upper back", "الكتف الخلفي، أعلى الظهر", "כתף אחורית, גב עליון"),
    [
      T("Hinge forward with a neutral back.", "ميل لقدّام من الحوض مع تثبيت ظهرك.", "התכופף קדימה עם גב ניטרלי."),
      T("Keep your elbows slightly bent.", "اثنِ كواعك شوي.", "כופף מעט את המרפקים."),
      T("Raise your arms outward.", "افتح إيديك لجوانبك.", "הרם את הידיים לצדדים."),
      T("Lower slowly.", "نزّل ببطء.", "הורד לאט.")
    ],
    [
      T("Using momentum.", "استخدام الاندفاع.", "שימוש בתנופה."),
      T("Shrugging excessively.", "رفع الكتاف كثير.", "הרמת כתפיים מוגזמת.")
    ]
  );

  add(
    "Reverse Pec Deck",
    T("Rear shoulders, upper back", "الكتف الخلفي، أعلى الظهر", "כתף אחורית, גב עליון"),
    [
      T("Adjust the machine seat.", "اضبط كرسي الجهاز.", "כוון את מושב המכשיר."),
      T("Face the pad and grip the handles.", "اقعد باتجاه المسند وامسك المقابض.", "פנה למשענת ואחוז בידיות."),
      T("Open your arms outward.", "افتح إيديك لجوانبك.", "פתח את הידיים לצדדים."),
      T("Return slowly.", "ارجع ببطء.", "חזור לאט.")
    ],
    [
      T("Lifting the chest off the pad.", "رفع الصدر عن المسند.", "הרמת החזה מהמשענת."),
      T("Using excessive weight.", "وزن ثقيل زيادة.", "משקל כבד מדי.")
    ]
  );

  add(
    "Bent-over Reverse Fly",
    T("Rear shoulders, upper back", "الكتف الخلفي، أعلى الظهر", "כתף אחורית, גב עליון"),
    [
      T("Bend forward at your hips.", "ميل لقدّام من الحوض.", "התכופף קדימה מהאגן."),
      T("Keep your back neutral.", "ثبّت ظهرك.", "שמור על גב ניטרלי."),
      T("Raise your arms out to the sides.", "ارفع إيديك لجنبك.", "הרם את הידיים לצדדים."),
      T("Lower slowly.", "نزّل ببطء.", "הורד לאט.")
    ],
    [
      T("Swinging the torso.", "ترجيح الجسم.", "נדנוד הגוף."),
      T("Using excessive weight.", "وزن ثقيل زيادة.", "משקל כבד מדי.")
    ]
  );

  // ARMS

  add(
    "Biceps Curl",
    T("Biceps", "البايسبس", "יד קדמית"),
    [
      T("Keep your elbows near your sides.", "خلّي كواعك قريبين من جسمك.", "שמור על המרפקים ליד הגוף."),
      T("Curl the weight upward.", "ارفع الوزن باتجاه كتافك.", "כופף את היד כלפי מעלה."),
      T("Avoid swinging.", "تجنّب ترجيح الجسم.", "הימנע מתנופה."),
      T("Lower slowly.", "نزّل ببطء.", "הורד לאט.")
    ],
    [
      T("Swinging your torso.", "ترجيح الجسم.", "נדנוד הגוף."),
      T("Moving the elbows excessively.", "تحريك الكواع كثير.", "תנועה מוגזמת של המרפקים.")
    ]
  );

  add(
    "Hammer Curl",
    T("Biceps, brachialis, forearms", "البايسبس، العضلة العضدية، الساعد", "יד קדמית, ברכיאליס, אמות"),
    [
      T("Hold dumbbells with palms facing inward.", "امسك الدمبلز وراحة إيديك باتجاه جسمك.", "החזק משקולות כשכפות הידיים פונות פנימה."),
      T("Keep elbows near your sides.", "ثبّت كواعك جنب جسمك.", "שמור על המרפקים ליד הגוף."),
      T("Curl the dumbbells upward.", "ارفع الدمبلز لفوق.", "כופף את המשקולות למעלה."),
      T("Lower slowly.", "نزّل ببطء.", "הורד לאט.")
    ],
    [
      T("Swinging the torso.", "ترجيح الجسم.", "נדנוד הגוף."),
      T("Rotating the wrists unnecessarily.", "لفّ المعصم بدون داعي.", "סיבוב מיותר של שורש כף היד.")
    ]
  );

  add(
    "Cable Curl",
    T("Biceps", "البايسبس", "יד קדמית"),
    [
      T("Set the cable pulley low.", "اضبط الكيبل على مستوى منخفض.", "כוון את הכבל לגובה נמוך."),
      T("Keep elbows close to your body.", "ثبّت كواعك جنب جسمك.", "שמור על המרפקים ליד הגוף."),
      T("Curl the handle upward.", "اسحب المقبض لفوق.", "כופף את הידית למעלה."),
      T("Return slowly.", "ارجع ببطء.", "חזור לאט.")
    ],
    [
      T("Leaning backward.", "الميلان لورا.", "הישענות לאחור."),
      T("Moving elbows excessively.", "تحريك الكواع كثير.", "תנועה מוגזמת של המרפקים.")
    ]
  );

  add(
    "Backpack Curl",
    T("Biceps", "البايسبس", "יד קדמית"),
    [
      T("Hold a securely closed backpack.", "امسك شنطة مسكّرة منيح.", "החזק תיק סגור היטב."),
      T("Keep elbows near your sides.", "خلّي كواعك جنب جسمك.", "שמור על המרפקים ליד הגוף."),
      T("Curl the backpack upward.", "ارفع الشنطة لفوق.", "הרם את התיק בכיפוף מרפקים."),
      T("Lower slowly.", "نزّل ببطء.", "הורד לאט.")
    ],
    [
      T("Using an unstable backpack.", "استخدام شنطة مش ثابتة.", "שימוש בתיק לא יציב."),
      T("Swinging the torso.", "ترجيح الجسم.", "נדנוד הגוף.")
    ]
  );

  add(
    "Triceps Pushdown",
    T("Triceps", "الترايسبس", "יד אחורית"),
    [
      T("Stand close to the cable machine.", "وقف قريب من جهاز الكيبل.", "עמוד קרוב למכשיר הכבלים."),
      T("Keep elbows near your torso.", "ثبّت كواعك جنب جسمك.", "שמור על המרפקים ליד הגוף."),
      T("Push the handle downward.", "ادفع المقبض لتحت.", "דחוף את הידית למטה."),
      T("Return slowly.", "ارجع ببطء.", "חזור לאט.")
    ],
    [
      T("Moving elbows excessively.", "تحريك الكواع كثير.", "תנועה מוגזמת של המרפקים."),
      T("Using body momentum.", "استخدام اندفاع الجسم.", "שימוש בתנופת הגוף.")
    ]
  );

  add(
    "Overhead Triceps Extension",
    T("Triceps", "الترايسبس", "יד אחורית"),
    [
      T("Hold a manageable weight overhead.", "امسك وزن مناسب فوق راسك.", "החזק משקל מתאים מעל הראש."),
      T("Keep upper arms relatively stable.", "ثبّت الجزء العلوي من إيديك.", "שמור על הזרועות העליונות יציבות."),
      T("Bend your elbows to lower the weight.", "اثنِ كواعك لتنزّل الوزن.", "כופף את המרפקים להורדת המשקל."),
      T("Extend your elbows upward.", "مدّ كواعك لفوق.", "יישר את המרפקים למעלה.")
    ],
    [
      T("Arching the lower back excessively.", "تقويس أسفل الظهر كثير.", "הקשתת יתר בגב התחתון."),
      T("Using excessive weight.", "وزن ثقيل زيادة.", "משקל כבד מדי.")
    ]
  );

  add(
    "Close-grip Push-ups",
    T("Triceps, chest, shoulders", "الترايسبس، الصدر، الأكتاف", "יד אחורית, חזה, כתפיים"),
    [
      T("Place your hands slightly narrower than usual.", "حط إيديك أقرب لبعض من البوش أب العادي.", "מקם ידיים מעט קרובות יותר."),
      T("Keep your body straight.", "خلّي جسمك مستقيم.", "שמור על גוף ישר."),
      T("Lower with elbows close to your body.", "انزل وكواعك قريبين من جسمك.", "רד עם מרפקים קרובים לגוף."),
      T("Push back up.", "ادفع لفوق.", "דחוף למעלה.")
    ],
    [
      T("Forcing an uncomfortable hand position.", "وضع الإيدين بمسافة بتوجع المعصم.", "מיקום ידיים לא נוח."),
      T("Dropping the hips.", "تنزيل الحوض.", "שקיעת האגן.")
    ]
  );

  // CORE

  add(
    "Plank",
    T("Core, abdominal stabilizers", "عضلات البطن وتثبيت الجسم", "שרירי ליבה ומייצבים"),
    [
      T("Place forearms on the floor.", "حط ساعديك على الأرض.", "הנח אמות על הרצפה."),
      T("Keep your body in a straight line.", "خلّي جسمك بخط مستقيم.", "שמור על גוף בקו ישר."),
      T("Brace your core and breathe normally.", "شدّ بطنك وتنفس بشكل طبيعي.", "כווץ את הליבה ונשום כרגיל."),
      T("Hold for the prescribed time.", "اثبت للوقت المطلوب.", "החזק למשך הזמן שנקבע.")
    ],
    [
      T("Dropping the hips.", "تنزيل الحوض.", "שקיעת האגן."),
      T("Holding your breath.", "حبس النفس.", "עצירת נשימה.")
    ]
  );

  function language() {
    let code = "en";

    if (typeof window.getLanguage === "function") {
      code = window.getLanguage();
    } else {
      code =
        localStorage.getItem("bodymode_language") ||
        "en";
    }

    return ["en", "ar", "he", "es", "fr", "de", "tr", "pt", "ru", "it"].includes(code)
      ? code
      : "en";
  }

  function translate(value, code) {
    if (!value) return "";

    if (typeof value === "string") {
      return value;
    }

    return value[code] || value.en || "";
  }

  window.BodyModeExercises = {
    get(name) {
      const item = library[name];

      if (!item) return null;

      const code = language();
      const localized = genericGuide(item, code, name);
      if (localized) return localized;

      return {
        muscles: translate(item.muscles, code),
        steps: item.steps.map(step =>
          translate(step, code)
        ),
        mistakes: item.mistakes.map(mistake =>
          translate(mistake, code)
        ),
        video: item.video || "",
        openVideo: openVideoFor(name)
      };
    },

    has(name) {
      return Boolean(library[name]);
    },

    names() {
      return Object.keys(library);
    }
  };
})();
