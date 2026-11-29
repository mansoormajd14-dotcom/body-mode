
/*
  BODY MODE — PERSONAL RECORDS v2.0
  Live search + current plan + Supabase records
*/

(() => {
  "use strict";

  const TABLE = "workout_sets";
  const PAGE_SIZE = 500;

  const state = {
    root: null,
    rows: [],
    selected: "",
    search: "",
    open: false,
    loading: false,
    error: "",
    request: 0
  };

  const words = {
    ar: {
      title: "الأرقام القياسية",
      subtitle: "تابع قوتك وتطورك في كل تمرين",
      search: "ابحث عن أي تمرين...",
      refresh: "تحديث",
      exercises: "التمارين",
      sets: "المجموعات",
      achievements: "الإنجازات",
      weight: "أعلى وزن",
      strength: "القوة التقديرية",
      volume: "أكبر حجم لمجموعة",
      progress: "تطور القوة",
      recent: "الإنجازات الأخيرة",
      first: "أول مجموعة",
      latest: "آخر مجموعة",
      current: "ضمن خطتك الحالية",
      previous: "تمرين سابق",
      empty: "ما في مجموعات مسجلة لهذا التمرين بعد.",
      noResults: "ما في تمارين مطابقة.",
      loading: "جارٍ تحميل البيانات...",
      login: "سجّل دخولك أولًا.",
      error: "تعذّر تحميل البيانات.",
      kg: "كغم",
      reps: "تكرارات",
      estimate: "القوة التقديرية ليست قياسًا فعليًا لأقصى وزن.",
      weightRecord: "رقم قياسي بالوزن",
      strengthRecord: "رقم قياسي بالقوة",
      volumeRecord: "رقم قياسي بالحجم"
    },
    en: {
      title: "Personal Records",
      subtitle: "Track your strength and progress",
      search: "Search exercises...",
      refresh: "Refresh",
      exercises: "Exercises",
      sets: "Logged Sets",
      achievements: "Achievements",
      weight: "Highest Weight",
      strength: "Estimated 1RM",
      volume: "Best Set Volume",
      progress: "Strength Progress",
      recent: "Recent Achievements",
      first: "First Set",
      latest: "Latest Set",
      current: "Current Plan",
      previous: "Previous Exercise",
      empty: "No sets logged for this exercise yet.",
      noResults: "No matching exercises.",
      loading: "Loading records...",
      login: "Please log in.",
      error: "Could not load records.",
      kg: "kg",
      reps: "reps",
      estimate: "Estimated 1RM is not a tested maximum.",
      weightRecord: "Weight Record",
      strengthRecord: "Strength Record",
      volumeRecord: "Volume Record"
    },
    he: {
      title: "שיאים אישיים",
      subtitle: "מעקב אחר כוח והתקדמות",
      search: "חפש תרגיל...",
      refresh: "רענן",
      exercises: "תרגילים",
      sets: "סטים",
      achievements: "הישגים",
      weight: "משקל מרבי",
      strength: "כוח משוער",
      volume: "נפח סט מרבי",
      progress: "התקדמות כוח",
      recent: "הישגים אחרונים",
      first: "סט ראשון",
      latest: "סט אחרון",
      current: "בתוכנית הנוכחית",
      previous: "תרגיל קודם",
      empty: "עדיין אין סטים לתרגיל הזה.",
      noResults: "לא נמצאו תרגילים.",
      loading: "טוען נתונים...",
      login: "יש להתחבר.",
      error: "טעינת הנתונים נכשלה.",
      kg: "ק״ג",
      reps: "חזרות",
      estimate: "הכוח המשוער אינו מדידה בפועל.",
      weightRecord: "שיא משקל",
      strengthRecord: "שיא כוח",
      volumeRecord: "שיא נפח"
    }
  };

  function lang() {
    let value = "ar";

    try {
      value = typeof window.getLanguage === "function"
        ? window.getLanguage()
        : localStorage.getItem("bodymode_language") || "ar";
    } catch (_) {}

    return words[value] ? value : "ar";
  }

  function t(key) {
    return words[lang()][key] || key;
  }

  function el(tag, cls = "", text) {
    const element = document.createElement(tag);
    if (cls) element.className = cls;
    if (text !== undefined) {
      element.textContent = String(text);
    }
    return element;
  }

  function key(name) {
    return String(name || "")
      .trim()
      .replace(/\s+/g, " ")
      .toLocaleLowerCase();
  }

  function number(value, digits = 1) {
    return new Intl.NumberFormat(lang(), {
      maximumFractionDigits: digits
    }).format(Number(value) || 0);
  }

  function date(value) {
    const parsed = new Date(value);

    if (Number.isNaN(parsed.getTime())) return "";

    return new Intl.DateTimeFormat(lang(), {
      dateStyle: "medium"
    }).format(parsed);
  }

  function estimatedMax(row) {
    const weight = Number(row.weight_kg);
    const reps = Number(row.reps);

    if (
      !Number.isFinite(weight) ||
      weight <= 0 ||
      !Number.isInteger(reps) ||
      reps < 1 ||
      reps > 12
    ) return null;

    return reps === 1
      ? weight
      : weight * (1 + reps / 30);
  }

  function setVolume(row) {
    return Number(row.weight_kg) * Number(row.reps);
  }

  function planNames() {
    const names = new Map();

    document.querySelectorAll(
      "#workoutPlanSection .bmw-exercise-name"
    ).forEach(element => {
      const name = element.textContent.trim();

      if (name) names.set(key(name), name);
    });

    return names;
  }

  function exerciseNames() {
    const names = planNames();

    state.rows.forEach(row => {
      const name = String(row.exercise_name || "").trim();

      if (name && !names.has(key(name))) {
        names.set(key(name), name);
      }
    });

    return [...names.values()].sort((a, b) =>
      a.localeCompare(b)
    );
  }

  function matchingNames(query) {
    const term = key(query);

    const matches = exerciseNames().filter(name =>
      key(name).includes(term)
    );

    return matches.sort((a, b) => {
      const aStarts = key(a).startsWith(term) ? 0 : 1;
      const bStarts = key(b).startsWith(term) ? 0 : 1;

      return aStarts - bStarts || a.localeCompare(b);
    });
  }

  function selectedRows() {
    return state.rows
      .filter(row =>
        key(row.exercise_name) === key(state.selected)
      )
      .sort((a, b) =>
        new Date(a.completed_at) -
        new Date(b.completed_at)
      );
  }

  function statistics(rows) {
    let maxWeight = 0;
    let maxVolume = 0;
    let maxStrength = null;

    rows.forEach(row => {
      maxWeight = Math.max(
        maxWeight,
        Number(row.weight_kg)
      );

      maxVolume = Math.max(
        maxVolume,
        setVolume(row)
      );

      const estimate = estimatedMax(row);

      if (estimate !== null) {
        maxStrength = Math.max(
          maxStrength ?? 0,
          estimate
        );
      }
    });

    return { maxWeight, maxVolume, maxStrength };
  }

  function achievements(rows) {
    let bestWeight = -Infinity;
    let bestStrength = -Infinity;
    let bestVolume = -Infinity;

    const result = [];

    rows.forEach(row => {
      const weight = Number(row.weight_kg);
      const strength = estimatedMax(row);
      const volume = setVolume(row);

      if (weight > bestWeight) {
        if (bestWeight !== -Infinity) {
          result.push({
            type: "weightRecord",
            value: weight,
            at: row.completed_at
          });
        }
        bestWeight = weight;
      }

      if (
        strength !== null &&
        strength > bestStrength
      ) {
        if (bestStrength !== -Infinity) {
          result.push({
            type: "strengthRecord",
            value: strength,
            at: row.completed_at
          });
        }
        bestStrength = strength;
      }

      if (volume > bestVolume) {
        if (bestVolume !== -Infinity) {
          result.push({
            type: "volumeRecord",
            value: volume,
            at: row.completed_at
          });
        }
        bestVolume = volume;
      }
    });

    return result.reverse();
  }

  function addStyles() {
    if (document.getElementById("bmpr-v2-css")) return;

    const style = el("style");
    style.id = "bmpr-v2-css";

    style.textContent = `
      #bodymodePersonalRecords {
        max-width: 1250px;
        margin: 35px auto;
        padding: 24px;
        background: #101012;
        border: 1px solid #514022;
        border-radius: 20px;
        color: #fff;
        font-family: inherit;
        box-sizing: border-box;
      }

      #bodymodePersonalRecords * {
        box-sizing: border-box;
      }

      .bmpr2-head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 18px;
        margin-bottom: 25px;
      }

      .bmpr2-title {
        margin: 0;
        color: #e8bc50;
        font-size: 27px;
        font-weight: 900;
      }

      .bmpr2-subtitle {
        color: #999;
        font-size: 13px;
        margin: 7px 0 0;
      }

      .bmpr2-controls {
        display: flex;
        gap: 10px;
        align-items: center;
      }

      .bmpr2-searchbox {
        position: relative;
        width: 310px;
        max-width: 100%;
      }

      .bmpr2-search {
        display: block;
        width: 100%;
        height: 46px;
        border: 1px solid #69532b;
        border-radius: 12px;
        background: #202023;
        color: #fff;
        padding: 0 15px;
        font: inherit;
        outline: none;
      }

      .bmpr2-search:focus {
        border-color: #e8bc50;
        box-shadow: 0 0 0 2px #e8bc5022;
      }

      .bmpr2-results {
        position: absolute;
        top: calc(100% + 7px);
        inset-inline-start: 0;
        width: 100%;
        max-height: 300px;
        overflow-y: auto;
        background: #202023;
        border: 1px solid #806632;
        border-radius: 12px;
        box-shadow: 0 15px 40px #0009;
        z-index: 999;
        padding: 5px;
      }

      .bmpr2-option {
        display: block;
        width: 100%;
        padding: 12px;
        text-align: start;
        border: 0;
        border-radius: 8px;
        background: transparent;
        color: #fff;
        cursor: pointer;
        font: inherit;
        font-size: 13px;
      }

      .bmpr2-option:hover,
      .bmpr2-option:focus {
        background: #4a3a20;
        color: #f5cf78;
        outline: none;
      }

      .bmpr2-option small {
        display: block;
        color: #aaa;
        font-size: 11px;
        margin-top: 4px;
      }

      .bmpr2-refresh {
        height: 46px;
        padding: 0 18px;
        background: #28231a;
        border: 1px solid #806632;
        border-radius: 11px;
        color: #e8bc50;
        font: inherit;
        font-weight: 800;
        cursor: pointer;
      }

      .bmpr2-refresh:hover {
        background: #45351c;
      }

      .bmpr2-overview,
      .bmpr2-metrics {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 13px;
        margin-bottom: 20px;
      }

      .bmpr2-card {
        background: #202024;
        border: 1px solid #39393e;
        border-radius: 13px;
        padding: 18px;
      }

      .bmpr2-card span {
        display: block;
        color: #aaa;
        font-size: 12px;
        margin-bottom: 9px;
      }

      .bmpr2-card strong {
        color: #e8bc50;
        font-size: 24px;
        font-weight: 900;
      }

      .bmpr2-section {
        background: #19191c;
        border: 1px solid #38383c;
        border-radius: 14px;
        padding: 19px;
        margin-bottom: 18px;
      }

      .bmpr2-section h3 {
        margin: 0 0 16px;
        color: #fff;
        font-size: 18px;
      }

      .bmpr2-tag {
        display: inline-block;
        margin-bottom: 18px;
        padding: 7px 12px;
        border-radius: 20px;
        background: #302719;
        color: #e8bc50;
        font-size: 12px;
      }

      .bmpr2-empty {
        padding: 20px 0;
        color: #aaa;
      }

      .bmpr2-achievement {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 12px;
        padding: 13px;
        margin: 8px 0;
        border: 1px solid #4c3d25;
        border-radius: 10px;
        background: #26221c;
      }

      .bmpr2-achievement strong {
        color: #e8bc50;
      }

      .bmpr2-note {
        color: #999;
        font-size: 12px;
        line-height: 1.6;
      }

      .bmpr2-chart {
        width: 100%;
        overflow: hidden;
      }

      .bmpr2-chart svg {
        width: 100%;
        height: auto;
        display: block;
      }

      @media (max-width: 750px) {
        #bodymodePersonalRecords {
          padding: 15px;
        }

        .bmpr2-controls,
        .bmpr2-searchbox {
          width: 100%;
        }

        .bmpr2-overview,
        .bmpr2-metrics {
          grid-template-columns: 1fr;
        }

        .bmpr2-head {
          align-items: stretch;
        }
      }
    `;

    document.head.appendChild(style);
  }

  function metric(label, value) {
    const card = el("div", "bmpr2-card");
    card.appendChild(el("span", "", label));
    card.appendChild(el("strong", "", value));
    return card;
  }

  function chart(container, rows) {
    const daily = new Map();

    rows.forEach(row => {
      const value = estimatedMax(row);
      if (value === null) return;

      if (!row.completed_at) return;
      const date = new Date(row.completed_at);
      if (Number.isNaN(date.getTime())) return;

      const day = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0")
      ].join("-");

      daily.set(
        day,
        Math.max(daily.get(day) || 0, value)
      );
    });

    const points = [...daily.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]));

    if (!points.length) {
      container.appendChild(
        el("p", "bmpr2-empty", t("empty"))
      );
      return;
    }

    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");

    svg.setAttribute("viewBox", "0 0 800 260");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", t("progress"));

    const max = Math.max(
      1,
      ...points.map(point => point[1])
    ) * 1.15;

    const x = i => 55 + (
      points.length === 1
        ? 350
        : i * 710 / (points.length - 1)
    );

    const y = value => 215 - value / max * 190;

    function shape(tag, attributes = {}, text) {
      const item = document.createElementNS(ns, tag);

      Object.entries(attributes).forEach(([name, value]) =>
        item.setAttribute(name, value)
      );

      if (text !== undefined) {
        item.textContent = text;
      }

      return item;
    }

    for (let i = 0; i <= 4; i++) {
      const value = max * i / 4;
      const yy = y(value);

      svg.appendChild(shape("line", {
        x1: 55,
        y1: yy,
        x2: 780,
        y2: yy,
        stroke: "#414148",
        "stroke-dasharray": "5 5"
      }));

      svg.appendChild(shape("text", {
        x: 45,
        y: yy + 4,
        fill: "#aaa",
        "font-size": 12,
        "text-anchor": "end"
      }, number(value)));
    }

    if (points.length > 1) {
      svg.appendChild(shape("polyline", {
        points: points.map((point, i) =>
          `${x(i)},${y(point[1])}`
        ).join(" "),
        fill: "none",
        stroke: "#e8bc50",
        "stroke-width": 3
      }));
    }

    points.forEach((point, i) => {
      const circle = shape("circle", {
        cx: x(i),
        cy: y(point[1]),
        r: 6,
        fill: "#e8bc50"
      });

      circle.appendChild(
        shape("title", {}, `${point[0]}: ${number(point[1])}`)
      );

      svg.appendChild(circle);
    });

    container.appendChild(svg);
  }

  function selectExercise(name) {
    state.selected = name;
    state.search = name;
    state.open = false;
    render();
  }

  function renderSearch(parent) {
    const wrapper = el("div", "bmpr2-searchbox");
    const input = el("input", "bmpr2-search");

    input.type = "search";
    input.placeholder = t("search");
    input.autocomplete = "off";
    input.value = state.search;

    const results = el("div", "bmpr2-results");
    results.hidden = true;

    function updateResults() {
      const matches = matchingNames(input.value);

      results.replaceChildren();

      if (!state.open) {
        results.hidden = true;
        return;
      }

      if (!matches.length) {
        results.appendChild(
          el("div", "bmpr2-empty", t("noResults"))
        );
      } else {
        matches.slice(0, 30).forEach(name => {
          const option = el("button", "bmpr2-option", name);
          option.type = "button";

          const isCurrent = planNames().has(key(name));

          option.appendChild(
            el(
              "small",
              "",
              isCurrent ? t("current") : t("previous")
            )
          );

          option.addEventListener("mousedown", event => {
            event.preventDefault();
            selectExercise(name);
          });

          results.appendChild(option);
        });
      }

      results.hidden = false;
    }

    input.addEventListener("focus", () => {
      state.open = true;
      updateResults();
    });

    input.addEventListener("input", () => {
      state.search = input.value;
      state.open = true;
      updateResults();
    });

    input.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        state.open = false;
        updateResults();
        input.blur();
      }

      if (event.key === "Enter") {
        const first = matchingNames(input.value)[0];

        if (first) {
          selectExercise(first);
        }
      }
    });

    input.addEventListener("blur", () => {
      setTimeout(() => {
        state.open = false;
        results.hidden = true;
      }, 150);
    });

    wrapper.append(input, results);
    parent.appendChild(wrapper);
  }

  function render() {
    if (!state.root) return;

    const root = state.root;
    root.replaceChildren();

    root.dir = lang() === "en" ? "ltr" : "rtl";

    const names = exerciseNames();

    if (
      state.selected &&
      !names.some(name =>
        key(name) === key(state.selected)
      )
    ) {
      state.selected = "";
    }

    if (!state.selected && names.length) {
      state.selected = names[0];
    }

    const header = el("div", "bmpr2-head");
    const heading = el("div");

    heading.append(
      el("h2", "bmpr2-title", "🏆 " + t("title")),
      el("p", "bmpr2-subtitle", t("subtitle"))
    );

    const controls = el("div", "bmpr2-controls");

    renderSearch(controls);

    const refresh = el(
      "button",
      "bmpr2-refresh",
      t("refresh")
    );

    refresh.type = "button";
    refresh.addEventListener("click", load);

    controls.appendChild(refresh);
    header.append(heading, controls);
    root.appendChild(header);

    if (state.loading) {
      root.appendChild(
        el("p", "bmpr2-empty", t("loading"))
      );
      return;
    }

    if (state.error) {
      root.appendChild(
        el("p", "bmpr2-empty", state.error)
      );
      return;
    }

    const allAchievements = names.flatMap(name =>
      achievements(
        state.rows
          .filter(row => key(row.exercise_name) === key(name))
          .sort((a, b) =>
            new Date(a.completed_at) -
            new Date(b.completed_at)
          )
      )
    );

    const overview = el("div", "bmpr2-overview");

    overview.append(
      metric(t("exercises"), number(names.length)),
      metric(t("sets"), number(state.rows.length)),
      metric(t("achievements"), number(allAchievements.length))
    );

    root.appendChild(overview);

    if (!state.selected) {
      root.appendChild(
        el("p", "bmpr2-empty", t("empty"))
      );
      return;
    }

    const rows = selectedRows();
    const stats = statistics(rows);

    const detail = el("div", "bmpr2-section");

    detail.appendChild(
      el("h3", "", state.selected)
    );

    detail.appendChild(
      el(
        "span",
        "bmpr2-tag",
        planNames().has(key(state.selected))
          ? t("current")
          : t("previous")
      )
    );

    root.appendChild(detail);

    if (!rows.length) {
      detail.appendChild(
        el("p", "bmpr2-empty", t("empty"))
      );
      return;
    }

    const metrics = el("div", "bmpr2-metrics");

    metrics.append(
      metric(
        t("weight"),
        `${number(stats.maxWeight)} ${t("kg")}`
      ),
      metric(
        t("strength"),
        stats.maxStrength === null
          ? "—"
          : `${number(stats.maxStrength)} ${t("kg")}`
      ),
      metric(
        t("volume"),
        `${number(stats.maxVolume)} ${t("kg")}`
      )
    );

    detail.appendChild(metrics);

    const first = rows[0];
    const latest = rows[rows.length - 1];

    const compare = el("div", "bmpr2-metrics");

    compare.append(
      metric(
        t("first"),
        `${number(first.weight_kg)} ${t("kg")} × ${first.reps}`
      ),
      metric(
        t("latest"),
        `${number(latest.weight_kg)} ${t("kg")} × ${latest.reps}`
      )
    );

    detail.appendChild(compare);

    const graph = el("div", "bmpr2-section");
    graph.appendChild(
      el("h3", "", t("progress"))
    );

    const graphArea = el("div", "bmpr2-chart");
    chart(graphArea, rows);

    graph.append(
      graphArea,
      el("p", "bmpr2-note", t("estimate"))
    );

    root.appendChild(graph);

    const history = el("div", "bmpr2-section");
    history.appendChild(
      el("h3", "", t("recent"))
    );

    const records = achievements(rows);

    if (!records.length) {
      history.appendChild(
        el("p", "bmpr2-empty", t("empty"))
      );
    } else {
      records.slice(0, 15).forEach(record => {
        const item = el("div", "bmpr2-achievement");

        item.append(
          el(
            "strong",
            "",
            "🏆 " + t(record.type)
          ),
          el(
            "span",
            "bmpr2-note",
            `${number(record.value)} ${t("kg")} — ${date(record.at)}`
          )
        );

        history.appendChild(item);
      });
    }

    root.appendChild(history);
  }

  async function load() {
    if (!state.root) return;

    const request = ++state.request;

    state.loading = true;
    state.error = "";
    render();

    try {
      const sb = window.supabaseClient;

      if (!sb) {
        throw new Error("Supabase client unavailable");
      }

      const { data: auth, error: authError } =
        await sb.auth.getUser();

      if (authError) throw authError;

      if (!auth?.user) {
        state.rows = [];
        state.error = t("login");
        return;
      }

      const rows = [];

      for (let offset = 0; ; offset += PAGE_SIZE) {
        const { data, error } = await sb
          .from(TABLE)
          .select(
            "id,exercise_name,weight_kg,reps,set_number,completed_at"
          )
          .eq("user_id", auth.user.id)
          .order("completed_at", { ascending: false })
          .order("id", { ascending: false })
          .range(offset, offset + PAGE_SIZE - 1);

        if (error) throw error;
        if (request !== state.request) return;

        rows.push(...(data || []));

        if (!data || data.length < PAGE_SIZE) break;
      }

      if (request !== state.request) return;

      state.rows = rows;

    } catch (error) {
      if (request !== state.request) return;

      console.error("[Body Mode PR]", error);
      state.error = `${t("error")} ${error.message || ""}`;

    } finally {
      if (request === state.request) {
        state.loading = false;
        render();
      }
    }
  }

  function init() {
    const dashboard = document.getElementById(
      "dashboardContent"
    );

    if (!dashboard) return;

    addStyles();

    let root = document.getElementById(
      "bodymodePersonalRecords"
    );

    if (!root) {
      root = el("section");
      root.id = "bodymodePersonalRecords";
      dashboard.appendChild(root);
    }

    state.root = root;

    window.addEventListener(
      "bodymode:workoutsetchanged",
      load
    );

    window.addEventListener(
      "bodymode:languagechange",
      render
    );

    document.addEventListener(
      "bodymode:languagechange",
      render
    );

    const observer = new MutationObserver(() => {
      const names = exerciseNames();

      if (names.length && state.root) {
        render();
      }
    });

    const plan = document.getElementById(
      "workoutPlanSection"
    );

    if (plan) {
      observer.observe(plan, {
        childList: true,
        subtree: true,
        characterData: true
      });
    }

    load();
  }

  window.BodyModePersonalRecords = {
    version: "2.0.0",
    reload: load,
    render,
    getExercises: exerciseNames,
    selectExercise
  };

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      init,
      { once: true }
    );
  } else {
    init();
  }
})();
