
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

    return translations[value] ? value : "en";
  }

  function tr() {
    return translations[languageCode()];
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

    if (data.experience === "beginner") {
      exercises = exercises.map(exercise => ({
        ...exercise,
        sets: Math.min(exercise.sets, 3)
      }));
    }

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

  function safeVideoURL(value) {
    if (!value) return "";

    try {
      const url = new URL(value);

      if (url.protocol !== "https:") return "";

      const host = url.hostname.toLowerCase();

      if (
        host === "www.youtube.com" ||
        host === "youtube.com" ||
        host === "www.youtube-nocookie.com" ||
        host === "youtube-nocookie.com"
      ) {
        if (url.pathname.startsWith("/embed/")) {
          return url.href;
        }

        if (url.pathname === "/watch") {
          const id = url.searchParams.get("v");

          if (id && /^[a-zA-Z0-9_-]{11}$/.test(id)) {
            return "https://www.youtube-nocookie.com/embed/" + id;
          }
        }
      }

      if (host === "youtu.be") {
        const id = url.pathname.slice(1);

        if (/^[a-zA-Z0-9_-]{11}$/.test(id)) {
          return "https://www.youtube-nocookie.com/embed/" + id;
        }
      }
    } catch (error) {
      console.warn("Invalid exercise video URL", error);
    }

    return "";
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

      const video = safeVideoURL(guide.video);

      if (video) {
        const iframe = create("iframe");
        iframe.src = video;
        iframe.title = name + " tutorial";
        iframe.loading = "lazy";
        iframe.referrerPolicy = "strict-origin-when-cross-origin";
        iframe.allow =
          "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture";
        iframe.allowFullscreen = true;

        content.appendChild(iframe);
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

    const card = create("article", "bmw-exercise");

    const heading = create(
      "h4",
      "bmw-exercise-name",
      currentName
    );

    card.appendChild(heading);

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

    card.appendChild(pills);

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
    section.dir =
      languageCode() === "en" ? "ltr" : "rtl";

    const text = tr();

    section.appendChild(
      create("h2", "bmw-heading", "🏋️ " + text.title)
    );

    section.appendChild(
      create("p", "bmw-subtitle", text.subtitle)
    );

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

    schedule.forEach((session, dayIndex) => {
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

        exercises.forEach((exercise, index) => {
          const key = [
            data.split || "auto",
            session.sessionIndex,
            index
          ].join(":");

          renderExercise(
            exercise,
            key,
            card,
            workoutKey
          );
        });
      }

      grid.appendChild(card);
    });

    section.appendChild(grid);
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
