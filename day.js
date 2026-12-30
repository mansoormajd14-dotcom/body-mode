globalThis.BMFeedback = (data) => {
  let ctx;
  return {
    ready() {
      try {
        if (data.sounds) {
          ctx ??= new AudioContext();
          ctx.resume();
        }
      } catch {}
    },
    hit(pr) {
      if (data.haptics) navigator.vibrate?.(pr ? [40, 60, 40] : 25);
      if (!ctx || !data.sounds) return;
      try {
        const o = ctx.createOscillator(),
          g = ctx.createGain(),
          start = ctx.currentTime;
        o.frequency.value = pr ? 880 : 440;
        g.gain.setValueAtTime(0.04, start);
        g.gain.exponentialRampToValueAtTime(0.0001, start + 0.15);
        o.connect(g);
        g.connect(ctx.destination);
        o.start();
        o.stop(start + 0.16);
      } catch {}
    },
    close() {
      ctx?.close();
    },
  };
};
globalThis.mountDay = ({
  body,
  data,
  rows,
  date,
  persist,
  open,
  labels,
  note,
}) => {
  const s = Journey.stats(rows, db.meals || [], data, date, db.recovery),
    r = data.journal?.[date] || db.recovery?.[date] || {},
    meals = (db.meals || []).filter((m) => m.date === date),
    m = Fuel.totals(meals),
    plan = data.gym?.calendar?.[date];
  function node(type, text, parent = body) {
    const n = document.createElement(type);
    n.textContent = text;
    parent.append(n);
    return n;
  }
  function action(label, fn, parent) {
    const b = node("button", label, parent);
    b.onclick = fn;
    return b;
  }
  const header = node("div", "");
  header.className = "brief";
  const h = new Date().getHours();
  node(
    "small",
    h < 12 ? "GOOD MORNING" : h < 18 ? "GOOD AFTERNOON" : "GOOD EVENING",
    header,
  );
  node("strong", (s.current.score || 0) + " / 100", header);
  node(
    "p",
    s.rank +
      " · " +
      s.xp +
      " XP · " +
      Journey.summary(Journey.span(rows, date, 7)).days +
      " training days this week",
    header,
  );
  node(
    "p",
    r.rest ? "Rest day" : plan?.title || "Choose today’s workout",
    header,
  );
  if (data.easyUntil >= date)
    node("p", "Lighter week through " + data.easyUntil, header);
  action(
    r.rest ? "Open recovery" : "Start training",
    () => open(r.rest ? 9 : 0),
    header,
  ).className = "daily-cta";
  const modes=node("details","");
  node("summary","Choose today’s mode",modes);
  for(const mode of ["Normal","Beast","Recovery","Quick","Comeback","Silent"]){
    action(mode,()=>{data.todayMode={date,mode};persist();open(0)},modes);
  }
  const journeys = {
    "Build Muscle": [
      "Save a routine",
      "Log two training days",
      "Review your training volume",
    ],
    "Get Stronger": [
      "Choose a main lift",
      "Record a comfortable set",
      "Compare your previous month",
    ],
    "Improve Fitness": [
      "Plan an active day",
      "Complete a session",
      "Log recovery",
    ],
    "Fat Loss": [
      "Choose a sustainable routine",
      "Plan a balanced meal",
      "Review weekly habits",
    ],
    "Athletic Performance": [
      "Plan a warm-up",
      "Log training",
      "Check your energy",
    ],
    Calisthenics: [
      "Choose a bodyweight movement",
      "Log reps",
      "Review a demonstration",
    ],
    "Home Fitness": [
      "Set available equipment",
      "Try a short workout",
      "Save a home template",
    ],
    "Healthy Lifestyle": [
      "Plan your rest day",
      "Log water",
      "Take a walking break",
    ],
  };
  if (journeys[data.goals?.name]) {
    const name = data.goals.name,
      steps = journeys[name],
      progress = (data.journeySteps ??= {}),
      n = progress[name] || 0;
    const box = node("article", "");
    node("strong", name + " · " + n + " / " + steps.length, box);
    node("p", steps[n] || "Journey complete ★", box);
    action(
      steps[n] ? "Mark complete" : "Restart journey",
      () => {
        progress[name] = steps[n] ? n + 1 : 0;
        persist();
        open(12);
      },
      box,
    );
  }
  const grid = node("div", "");
  grid.className = "brief-grid";
  for (const [name, value] of [
    ["Nutrition", m.calories + " kcal · " + m.protein + " g protein"],
    ["Water", (data.water?.[date] || 0) + " ml"],
    ["Sleep", r.sleep ? r.sleep + " h" : "No check-in"],
    ["Steps", r.steps || "No check-in"],
    ["Energy", r.energy || "No check-in"],
    ["Goal", data.goals?.name || "Set a goal"],
  ]) {
    const a = node("article", "", grid);
    node("small", name, a);
    node("div", value, a);
  }
  node("h3", "Short on time?");
  const quick = node("div", "");
  for (const n of [5, 10, 15])
    action(
      n + " min",
      () => {
        data.quick = n;
        open(0);
      },
      quick,
    );
  node("p", "Bodyweight sessions · includes warm-up");
  const settings = node("details", "");
  node("summary", "Customize appearance and shortcuts", settings);
  const theme = node("select", "", settings);
  theme.setAttribute("aria-label", "Theme");
  for (const k of ["Gold", "Mint", "Ice", "OLED"]) theme.add(new Option(k, k));
  const milestone=s.dates.length;
  if(milestone>=3)theme.add(new Option("Sunset","Sunset"));
  if(milestone>=10)theme.add(new Option("Orchid","Orchid"));
  node("small","Sunset unlocks at 3 logged days · Orchid at 10. You have "+milestone+".",settings);
  theme.value = data.theme || "Gold";
  theme.onchange = () => {
    data.theme = theme.value;
    body.closest("dialog").dataset.theme = theme.value;
    persist();
  };
  for (const [k, label] of [
    ["sounds", "Set confirmation sound"],
    ["haptics", "Vibrate on supported devices"],
  ]) {
    const box = node("label", label, settings),
      check = node("input", "", box);
    check.type = "checkbox";
    check.checked = !!data[k];
    check.onchange = () => {
      data[k] = check.checked;
      persist();
    };
  }
  node("p", "Select up to four home shortcuts.", settings);
  const pins = new Set(data.pins || [0, 1, 10]);
  labels.slice(0, 12).forEach((label, i) => {
    const box = node("label", label, settings),
      c = node("input", "", box);
    c.type = "checkbox";
    c.checked = pins.has(i);
    c.onchange = () => {
      if (c.checked && pins.size === 4) {
        c.checked = false;
        return note("Remove one shortcut first.");
      }
      if (c.checked) pins.add(i);
      else pins.delete(i);
      data.pins = [...pins];
      persist();
    };
  });
  action("Apply shortcuts", () => window.pulseHub(), settings);
};
