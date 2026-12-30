(() => {
  const C = PulseCore;
  const ranks = [
      "Bronze",
      "Silver",
      "Gold",
      "Platinum",
      "Diamond",
      "Elite",
      "Legend",
      "Beast Mode",
    ],
    limits = [0, 1000, 3000, 7500, 15000, 30000, 60000, 100000];
  function stats(rows, meals, data, date, recovery = {}) {
    const map = new Map();
    function get(d) {
      if (!map.has(d))
        map.set(d, { exercise: 0, meal: 0, recovery: 0, water: 0 });
      return map.get(d);
    }
    for (const r of rows) get(r.date).exercise = 30;
    for (const r of meals) get(r.date).meal = 25;
    for (const [d, n] of Object.entries(data.water || {}))
      if (n > 0) get(d).water = 15;
    for (const d of Object.keys(recovery)) get(d).recovery = 20;
    for (const [d, r] of Object.entries(data.journal || {})) {
      get(d).recovery = 20;
      if (r.rest) get(d).exercise = 30;
    }
    const dates = [...map.keys()].filter((k) => k <= date).sort();
    let xp = 0,
      days = 0;
    for (const d of dates) {
      const m = get(d);
      m.consistency = map.has(C.day(d, -1)) ? 10 : 0;
      m.score = Object.values(m).reduce((a, b) => a + b, 0);
      xp += m.score;
      if (m.exercise) days++;
    }
    const level = limits.filter((v) => v <= xp).length - 1;
    return {
      map,
      xp,
      days,
      rank: ranks[level],
      next: limits[level + 1],
      current: get(date),
      dates,
    };
  }
  function span(rows, date, days, offset = 0) {
    const end = C.day(date, -offset),
      begin = C.day(end, 1 - days);
    return rows.filter((r) => r.date >= begin && r.date <= end);
  }
  function summary(rows) {
    const total = rows.reduce((n, r) => n + r.reps * r.weight_kg, 0);
    return {
      days: new Set(rows.map((r) => r.date)).size,
      sets: rows.length,
      kg: Math.round(total),
    };
  }
  globalThis.Journey = { stats, span, summary };
  globalThis.mountJourney = ({
    body,
    el,
    date,
    rows,
    data,
    persist,
    tab,
    open,
    valid,
    note,
  }) => {
    const meals = db.meals || [],
      s = stats(rows, meals, data, date, db.recovery),
      journal = (data.journal ??= {}),
      now = journal[date] || {},
      goals = (data.goals ??= {}),
      week = span(rows, date, 7),
      month = span(rows, date, 30),
      previous = span(rows, date, 30, 30);
    let timer;
    function add(tag, text, parent = body) {
      const e = document.createElement(tag);
      e.textContent = text;
      parent.append(e);
      return e;
    }
    function button(label, fn, parent) {
      const b = add("button", label, parent);
      b.onclick = fn;
      return b;
    }
    function section(name) {
      const box = add("details", "");
      add("summary", name, box);
      return box;
    }
    function save() {
      persist();
      open(tab);
    }
    function line(r) {
      const m = summary(r);
      return m.days + " days · " + m.sets + " sets · " + m.kg + " kg lifted";
    }
    function field(
      parent,
      label,
      type,
      key,
      value = "",
      min = 0,
      max = 100000,
    ) {
      const wrap = add("label", label, parent),
        f = add("input", "", wrap);
      f.type = type;
      f.name = key;
      if (type === "number") {
        f.min = min;
        f.max = max;
        f.step = "any";
      } else if (type === "text") f.maxLength = 240;
      if (type === "checkbox") f.checked = !!value;
      else f.value = value ?? "";
      return f;
    }
    function meter(parent, name, n, max) {
      const p = add("p", name + " · " + n, parent),
        m = add("progress", "", p);
      m.max = max || 1;
      m.value = n;
    }
    if (tab === 8) {
      const report=section("Monthly report · "+date.slice(0,7));
      const thisMonth=rows.filter(r=>r.date.startsWith(date.slice(0,7)) && r.date<=date);
      add("article",line(thisMonth),report);
      const museum=section("Personal records · All logged sessions");
      const records=new Map();
      for(const row of rows){
        const metric=+row.weight_kg?"kg":"reps", key=row.exercise_name+" · "+metric;
        const value=+row.weight_kg||+row.reps;
        if(!records.has(key)||records.get(key).value<value)records.set(key,{value,date:row.date});
      }
      for(const [key,r] of records)add("p",key+" · "+r.value+" · "+r.date,museum);
      if(!records.size)add("p","Log a set to start your collection.",museum);
      add("h3", "Last 30 days");
      add("article", line(month));
      add("p", "Previous 30 · " + line(previous));
      const by = {},
        all = [...new Set(rows.map((r) => r.exercise_name))];
      for (const r of month) for(const region of C.regions(r.exercise_name))(by[region] ??= []).push(r);
      const volume = section("Muscle volume · 30 days");
      for (const [k, a] of Object.entries(by))
        add("p", k + " · " + line(a), volume);
      const chart = section("Strength · Compare with last month"),
        select = add("select", "", chart),
        out = add("div", "", chart);
      select.setAttribute("aria-label", "Exercise");
      for (const n of all) select.add(new Option(n, n));
      function graph() {
        out.replaceChildren();
        const filtered = rows.filter((r) => r.exercise_name === select.value);
        const load = filtered.some((r) => +r.weight_kg > 0),
          unit = load ? " kg" : " reps",
          val = (r) => (load ? +r.weight_kg : +r.reps);
        const best = (a) => a.reduce((m, r) => Math.max(m, val(r)), 0);
        const days = [...new Set(filtered.map((r) => r.date))].sort(),
          peak = best(filtered);
        add(
          "p",
          "Best · " +
            best(span(filtered, date, 30)) +
            unit +
            " / previous " +
            best(span(filtered, date, 30, 30)) +
            unit,
          out,
        );
        for (const d of days.slice(-12))
          meter(
            out,
            d + unit,
            best(filtered.filter((r) => r.date === d)),
            peak,
          );
        const daily=days.map(day=>best(filtered.filter(r=>r.date===day)));
        if(daily.length>1&&daily[0]>0){
          add("p","Strength index · "+Math.round(100*daily.at(-1)/daily[0])+" (first day = 100, best "+unit.trim()+" per day)",out);
          if(daily.length>=4&&new Set(daily.slice(-4)).size===1)
            add("p","Same best "+unit.trim()+" on four training days. Check reps and form before assuming a plateau.",out);
        }
        let last = 0;
        add("h4", "Milestones", out);
        for (const r of filtered.slice().reverse())
          if (val(r) > last) {
            last = val(r);
            add("p", r.date + " · " + last + unit, out);
          }
      }
      select.onchange = graph;
      if (all.length) graph();
      else add("p", "Log a set to start your chart.", out);
      const timeline = section("Body timeline · Weight & measurements"),
        weights = db.weight || {},
        sizes = data.sizes || {},
        days = [
          ...new Set([...Object.keys(weights), ...Object.keys(sizes)]),
        ].sort();
      if (days.length) {
        const slider = field(timeline, "Date", "range", "day", days.length - 1);
        slider.min = 0;
        slider.max = days.length - 1;
        slider.value = slider.max;
        const card = add("article", "", timeline);
        slider.oninput = () => {
          const d = days[+slider.value],
            m = sizes[d];
          card.textContent =
            d +
            " · " +
            (weights[d] ? weights[d] + " kg " : "") +
            (m
              ? "Waist " +
                m.Waist +
                " · Chest " +
                m.Chest +
                " · Hips " +
                m.Hips +
                " cm"
              : "");
        };
        slider.oninput();
        const trend = span(
          Object.entries(weights).map(([date, w]) => ({ date, w })),
          date,
          7,
        );
        if (trend.length)
          add(
            "p",
            "7-day average · " +
              (trend.reduce((sum, r) => sum + +r.w, 0) / trend.length).toFixed(
                1,
              ) +
              " kg",
            timeline,
          );
      } else
        add("p", "Add a weigh-in or measurements to get started.", timeline);
      const balance = section("Strength balance · equal reps"),
        form = add("form", "", balance);
      for (const k of ["Movement", "Left kg", "Right kg"])
        field(
          form,
          k,
          k === "Movement" ? "text" : "number",
          k,
          data.balance?.[k],
          0,
          1000,
        ).required = true;
      add("button", "Compare & save", form);
      form.onsubmit = (e) => {
        e.preventDefault();
        data.balance = Object.fromEntries(new FormData(form));
        save();
      };
      if (data.balance)
        add(
          "p",
          data.balance.Movement +
            " · difference " +
            Math.abs(
              data.balance["Left kg"] - data.balance["Right kg"],
            ).toFixed(1) +
            " kg",
          balance,
        );
      const target = section("Journey & goal date"),
        journey = add("select", "", target);
      for (const k of [
        "Build Muscle",
        "Get Stronger",
        "Improve Fitness",
        "Fat Loss",
        "Athletic Performance",
        "Calisthenics",
        "Home Fitness",
        "Healthy Lifestyle",
      ])
        journey.add(new Option(k, k));
      journey.value = goals.name || "Improve Fitness";
      journey.setAttribute("aria-label", "Journey");
      const due = field(target, "Target date", "date", "end", goals.date);
      button(
        "Set goal",
        () => {
          goals.name = journey.value;
          goals.date = due.value;
          save();
        },
        target,
      );
      if (goals.date)
        add(
          "p",
          goals.name +
            " · " +
            Math.max(
              0,
              Math.round(
                (Date.parse(goals.date) - Date.parse(date)) / 86400000,
              ),
            ) +
            " days remaining",
          target,
        );
      const top = Object.entries(by).sort(
        (a, b) => b[1].length - a[1].length,
      )[0];
      add(
        "article",
        "Body Mode DNA · " +
          (top ? top[0] + " was your most logged group. " : "") +
          summary(month).days +
          " training days this month.",
      );
      button("Print report / Save PDF", () => {
        const win = window.open("", "_blank");
        if (!win) return note("Allow the report window to print.");
        win.opener = null;
        win.document.title = "Body Mode · " + date;
        const pre = win.document.createElement("pre");
        pre.textContent =
          "BODY MODE   /   " +
          date +
          "\nLast 30 days · " +
          line(month) +
          "\nPrevious 30 days · " +
          line(previous) +
          "\n\n" +
          Object.entries(by)
            .map(([n, a]) => n + " · " + line(a))
            .join("\n") +
          "\n\n" +
          month
            .map(
              (r) =>
                r.date +
                "   " +
                r.exercise_name +
                "   " +
                r.reps +
                " × " +
                r.weight_kg +
                " kg",
            )
            .join("\n");
        win.document.body.append(pre);
        win.print();
      });
    }
    if (tab === 9) {
      add("p", "Daily check-in · Private to this account on this device.");
      const f = add("form", "");
      for (const [key, label, max] of [
        ["sleep", "Sleep hours", 24],
        ["quality", "Sleep quality", 5],
        ["energy", "Energy", 5],
        ["stress", "Stress", 5],
        ["soreness", "Soreness", 5],
        ["steps", "Steps", 150000],
        ["target", "Daily step goal", 150000],
      ]) {
        const input = field(
          f,
          label + (max === 5 ? " (1–5)" : ""),
          "number",
          key,
          now[key] ?? (key === "target" ? data.stepGoal : ""),
          max === 5 ? 1 : 0,
          max,
        );
        if (max === 5 || max === 150000) input.step = 1;
        if (key === "energy") input.required = true;
      }
      field(f, "Planned rest today", "checkbox", "rest", now.rest);
      field(f, "Journal", "text", "notes", now.notes);
      add("button", "Save check-in", f);
      f.onsubmit = (e) => {
        e.preventDefault();
        journal[date] = Object.fromEntries(new FormData(f));
        data.stepGoal = journal[date].target;
        save();
      };
      if (now.target) meter(body, "Steps today", +now.steps, +now.target);
      const steps = Object.entries(journal)
        .filter(([d]) => d >= C.day(date, -6) && d <= date)
        .reduce((a, [, r]) => a + Number(r.steps || 0), 0);
      add(
        "article",
        "7-day walking challenge · " +
          steps +
          " steps" +
          (data.stepGoal ? " / " + 7 * data.stepGoal : ""),
      );
      const recovery = section("Recent training by muscle");
      add(
        "p",
        "Time since last logged set, not a measurement of recovery.",
        recovery,
      );
      const groups = new Set();
      for (const r of rows) {
        const m = C.muscle(r.exercise_name);
        if (groups.has(m)) continue;
        groups.add(m);
        add("p", m + " · " + r.date, recovery);
      }
      const easy = section("Comeback & deload");
      add(
        "p",
        "Shorten generated sessions to two exercises for seven days. Pick a comfortable effort and take breaks.",
        easy,
      );
      button(
        "Begin lighter week",
        () => {
          data.easyUntil = C.day(date, 6);
          save();
        },
        easy,
      );
      if (data.easyUntil >= date)
        button(
          "End lighter week · through " + data.easyUntil,
          () => {
            delete data.easyUntil;
            save();
          },
          easy,
        );
      const move = section("Mobility & breathing");
      add(
        "p",
        "Gentle shoulder circles → ankle circles → easy walk. Skip uncomfortable movements.",
        move,
      );
      const cue = add("article", "One minute · breathe comfortably", move);
      button(
        "Start / restart",
        () => {
          clearInterval(timer);
          const start = Date.now();
          timer = setInterval(() => {
            const elapsed = Math.floor((Date.now() - start) / 1000);
            cue.textContent =
              elapsed >= 60
                ? "Complete"
                : (elapsed % 8 < 4 ? "Breathe in" : "Breathe out") +
                  " · " +
                  (60 - elapsed);
            if (elapsed >= 60) clearInterval(timer);
          }, 250);
        },
        move,
      );
      button(
        "Stop",
        () => {
          clearInterval(timer);
          cue.textContent = "Stopped";
        },
        move,
      );
      const past = section("Past check-ins");
      for (const d of Object.keys(journal).sort().reverse()) {
        const a = journal[d];
        add("p", d + " · Energy " + a.energy + "/5 · " + a.notes, past);
        button(
          "Remove " + d,
          () => {
            delete journal[d];
            save();
          },
          past,
        );
      }
    }
    if (tab === 10) {
      const m = s.current,
        score = m.score || 0;
      add("small", "BODY MODE SCORE · " + date);
      add("div", score + " / 100").className = "pulse-stat";
      add(
        "p",
        "Logging score, not a health rating. A planned rest day counts. One point earns one XP. Based on available history.",
      );
      for (const [key, name, points] of [
        ["exercise", "Training or planned rest", 30],
        ["meal", "Log a meal", 25],
        ["recovery", "Check in", 20],
        ["water", "Log water", 15],
        ["consistency", "Also logged yesterday", 10],
      ])
        meter(body, name, m[key] || 0, points);
      add(
        "article",
        s.rank +
          " · " +
          s.xp +
          " XP" +
          (s.next ? " · " + (s.next - s.xp) + " to next rank" : ""),
      );
      const todayMission = [
        "Log your water",
        "Take a breathing break",
        "Plan a rest day",
        "Review your last workout",
        "Save a meal",
        "Check your energy",
        "Plan your next session",
      ];
      const mission = add("p", todayMission[new Date(date).getDay()]);
      button("Shuffle mission", () => {
        mission.textContent =
          todayMission[Math.floor(Math.random() * todayMission.length)];
      });
      for (const n of [7, 30, 90])
        meter(
          body,
          n + " day mission · active days",
          s.dates.filter((d) => d >= C.day(date, 1 - n)).length,
          n,
        );
      const year = section("Body Mode 365 · Last 365 days"),
        grid = add("div", "", year);
      grid.className = "discipline";
      for (let i = 364; i >= 0; i--) {
        const d = C.day(date, -i),
          a = s.map.get(d),
          b = add("span", "", grid);
        b.className = journal[d]?.rest
          ? "rest"
          : a?.exercise
            ? "done"
            : a?.score
              ? "partial"
              : "";
        b.title = d + " · " + (a?.score || 0);
        b.setAttribute("aria-label", b.title);
      }
      add(
        "p",
        "Green · training   Blue · rest   Gold · partial   Gray · no log",
        year,
      );
      const trophies = section("Trophies · Titles & avatar");
      const earned = [
        [s.days >= 1, "First step"],
        [s.days >= 7, "Regular"],
        [s.days >= 30, "Committed"],
        [s.days >= 90, "Dedicated"],
        [s.days >= 365, "Veteran"],
        [
          s.dates.some((d, i) => i > 0 && C.day(d, -7) > s.dates[i - 1]),
          "Comeback",
        ],
        [s.dates.some((d) => s.map.get(d).score === 100), "Full circle"],
      ];
      add(
        "article",
        ["◈", "✦", "◆", "⚡", "💎", "👑", "🔥", "🐐"][ranks.indexOf(s.rank)] +
          " " +
          (data.title || s.rank),
        trophies,
      );
      for (const [unlocked, name] of earned) {
        const b = button(
          (unlocked ? "★ " : "🔒 ") + name,
          () => {
            data.title = name;
            save();
          },
          trophies,
        );
        b.disabled = !unlocked;
      }
      const season = section("Season · " + date.slice(0, 7));
      const activeDays = s.dates.filter((d) =>
        d.startsWith(date.slice(0, 7)),
      ).length;
      meter(
        season,
        "Days logged",
        activeDays,
        new Date(+date.slice(0, 4), +date.slice(5, 7), 0).getDate(),
      );
      let streak = 0,
        shield = 0;
      for (let i = 0; i < 365; i++) {
        const d = C.day(date, -i);
        if (s.map.get(d)?.score) streak++;
        else if (i === 0) continue;
        else if (!shield && s.map.get(C.day(d, -1))?.score) shield = 1;
        else break;
      }
      add(
        "p",
        streak +
          " active days · " +
          (shield
            ? "One gap protected"
            : "One gap protected automatically if needed") +
          " · no XP for missed days",
        season,
      );
      if (activeDays >= 7) {
        data.rewards ??= {};
        const key = date.slice(0, 7);
        if (!data.rewards[key])
          button(
            "Reveal seasonal title",
            () => {
              data.rewards[key] = [
                "Trailblazer",
                "Night Owl",
                "Early Bird",
                "Unstoppable",
              ][Math.floor(Math.random() * 4)];
              save();
            },
            season,
          );
        else
          button(
            "Use title · " + data.rewards[key],
            () => {
              data.title = data.rewards[key];
              save();
            },
            season,
          );
      } else add("p", "Log seven days to reveal a mystery title.", season);
      const future = section("Letter to yourself · 90 days");
      if (data.letter) {
        add(
          "p",
          date >= data.letter.due
            ? data.letter.text
            : "Opens " + data.letter.due,
          future,
        );
        button(
          "Delete letter",
          () => {
            if (confirm("Delete your letter?")) {
              delete data.letter;
              save();
            }
          },
          future,
        );
      } else {
        const input = field(
          future,
          "Message saved on this device",
          "text",
          "letter",
        );
        button(
          "Save for 90 days",
          () => {
            if (input.value.trim()) {
              data.letter = { text: input.value, due: C.day(date, 90) };
              save();
            }
          },
          future,
        );
      }
    }
    return () => clearInterval(timer);
  };
})();
