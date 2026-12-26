(() => {
  const keys = ["calories", "protein", "carbs", "fat"];
  function totals(list, servings = 1) {
    return Object.fromEntries(
      keys.map((k) => [
        k,
        Math.round(
          (10 * list.reduce((s, m) => s + (+m[k] || 0), 0)) / servings,
        ) / 10,
      ]),
    );
  }
  function period(list, date, days) {
    const since = PulseCore.day(date, 1 - days);
    return list.filter((m) => m.date >= since && m.date <= date);
  }
  globalThis.Fuel = { totals, period };
  globalThis.mountFuel = ({ body, el, data, persist, date, note, valid }) => {
    const meals = db.meals || [],
      fuel = (data.fuel ??= { fav: [], cost: {}, reminders: [], checks: {} }),
      todayMeals = period(meals, date, 1),
      current = totals(todayMeals),
      form = el("form"),
      ingredients = [];
    const panel = document.createElement("div");
    panel.innerHTML =
      '<div class=macro></div><p id=left></p><details><summary>Quick add · Favorites · Copy yesterday</summary><button id=quick>Quick calories</button><button id=fav>Favorite the meal in the form</button><div id=shelf></div><h4>Yesterday · select a meal to review and save</h4><div id=yesterday></div></details><details><summary>Recipe builder · Meal prep</summary><p>Add each ingredient using the meal fields below. Use values for the full ingredient amount.</p><button id=ingredient>Add current ingredient</button><div id=parts></div><label>Recipe<input id=recipe maxlength=70></label><label>Portions<input id=servings type=number min=1 max=100 value=1></label><button id=divide>Fill form for one portion</button></details><details><summary>Arabic dishes · Food alternatives</summary><p>Choose a dish to enter your own recipe values. Ingredients and portions vary.</p><div id=dishes></div><label>Find foods with similar calories per 100 g<input type=number id=kcal min=1 max=950></label><button id=alt>Find similar foods</button><div id=alts></div></details><details><summary>Shopping list · Preferences</summary><label>Exclude ingredients from suggestions, comma separated<input maxlength=180 id=exclude></label><p>Check recipes and allergens yourself. List follows the meal planner below.</p><div id=list></div><label>Today’s food spending (your currency)<input id=cost type=number min=0 max=99999 step=.01></label><p id=spend></p></details><details><summary>Meal & supplement reminders · Ramadan</summary><p>Reminders appear while this nutrition panel is open. Choose your own times.</p><select id=kind aria-label="Reminder type"><option>Meal</option><option>Supplement</option><option>Suhoor</option><option>Iftar</option><option>Training</option></select><input id=at aria-label="Reminder time" type=time><button id=remind>Add reminder</button><div id=alarms></div><p id=due role=status></p></details><details><summary>Nutrition history</summary><div id=history></div></details>';
    body.prepend(panel);
    function text(host, s) {
      const p = document.createElement("p");
      p.textContent = s;
      host.append(p);
      return p;
    }
    function btn(host, s, fn) {
      const b = document.createElement("button");
      b.textContent = s;
      b.onclick = fn;
      host.append(b);
    }
    const read = () => {
      if (!form.reportValidity()) return;
      const f = Object.fromEntries(new FormData(form));
      return { name: f.name, ...totals([f]) };
    };
    function fill(m) {
      for (const k of ["name", ...keys]) form.elements[k].value = m[k] ?? "";
      form.scrollIntoView({ block: "center" });
      form.elements.name.focus();
    }
    for (const k of keys) {
      const target = +db.targets?.[k],
        ring = document.createElement("div");
      ring.style.setProperty(
        "--amount",
        (target > 0 ? Math.min(100, (current[k] * 100) / target) : 0) + "%",
      );
      ring.textContent = current[k] + (target ? " / " + target : "") + " " + k;
      el(".macro").append(ring);
    }
    el("#left").textContent = db.targets?.protein
      ? "Protein remaining · " +
        Math.max(0, Math.round(db.targets.protein - current.protein)) +
        " g"
      : "Set your macro goals to see remaining amounts.";
    el("#quick").onclick = () => {
      fill({ name: "Quick calories", protein: 0, carbs: 0, fat: 0 });
      form.elements.calories.focus();
    };
    function draw(arr, host, remove) {
      host.replaceChildren();
      arr.forEach((m, i) => {
        const line = document.createElement("div");
        btn(line, m.name + " · " + m.calories + " kcal", () => fill(m));
        if (remove)
          btn(line, "Remove", () => {
            arr.splice(i, 1);
            persist();
            draw(arr, host, true);
          });
        host.append(line);
      });
    }
    draw(fuel.fav, el("#shelf"), true);
    draw(
      meals.filter((m) => m.date === PulseCore.day(date, -1)),
      el("#yesterday"),
    );
    el("#fav").onclick = () => {
      const m = read();
      if (m) {
        fuel.fav.push(m);
        persist();
        draw(fuel.fav, el("#shelf"), true);
      }
    };
    el("#ingredient").onclick = () => {
      const m = read();
      if (m) {
        ingredients.push(m);
        draw(ingredients, el("#parts"), true);
        form.reset();
      }
    };
    el("#divide").onclick = () => {
      const n = +el("#servings").value;
      if (!ingredients.length || !Number.isInteger(n) || n < 1 || n > 100)
        return note("Add ingredients and choose 1–100 portions.");
      fill({
        name: el("#recipe").value || "Recipe portion",
        ...totals(ingredients, n),
      });
    };
    for (const s of [
      "مقلوبة · Maqluba",
      "منسف · Mansaf",
      "شاورما · Shawarma",
      "مسخن · Musakhan",
      "مجدرة · Mujaddara",
      "حمص · Hummus",
      "فلافل · Falafel",
      "فتوش · Fattoush",
      "تبولة · Tabbouleh",
      "كنافة · Knafeh",
    ])
      btn(el("#dishes"), s, () => fill({ name: s }));
    el("#alt").onclick = () => {
      const target = +el("#kcal").value,
        out = el("#alts");
      out.replaceChildren();
      if (target <= 0) return;
      for (const [, name, , values] of (window.foodDB || [])
        .filter(
          (r) =>
            Math.abs(r[3][0] - target) <= Math.max(3, target * 0.05) &&
            !excluded(r[1]),
        )
        .slice(0, 8))
        btn(out, name + " · " + values[0] + " kcal", () =>
          fill({
            name: name.slice(0, 65) + " · 100 g",
            ...Object.fromEntries(keys.map((k, i) => [k, values[i]])),
          }),
        );
      if (!out.children.length) text(out, "No matches in the local list.");
    };
    el("#exclude").value = fuel.exclude || "";
    function excluded(s) {
      return el("#exclude")
        .value.toLowerCase()
        .split(",")
        .some((x) => x.trim() && s.toLowerCase().includes(x.trim()));
    }
    function list() {
      const out = el("#list");
      out.replaceChildren();
      const items = new Set();
      for (const a of el("#menuweek").children) {
        const parts =
          a.textContent.split(" · ")[1]?.split(/ with | and | \+ /) || [];
        a.hidden = parts.some(excluded);
        if (!a.hidden) parts.forEach((x) => items.add(x));
      }
      for (const item of items) {
        const b = document.createElement("label"),
          box = document.createElement("input");
        box.type = "checkbox";
        box.checked = !!fuel.checks[item];
        box.onchange = () => {
          fuel.checks[item] = box.checked;
          persist();
        };
        b.append(box, item);
        out.append(b);
      }
      if (!items.size)
        text(out, "No suggestions match. Adjust your preferences.");
    }
    el("#exclude").oninput = () => {
      fuel.exclude = el("#exclude").value;
      persist();
      list();
    };
    const observer = new MutationObserver(list);
    observer.observe(el("#menuweek"), { childList: true });
    list();
    el("#cost").value = fuel.cost[date] ?? "";
    function spending() {
      el("#spend").textContent =
        "Last 7 days · " +
        Array.from(
          { length: 7 },
          (_, i) => fuel.cost[PulseCore.day(date, -i)] || 0,
        )
          .reduce((a, b) => a + b, 0)
          .toFixed(2);
    }
    el("#cost").onchange = (e) => {
      if (e.target.checkValidity()) {
        fuel.cost[date] = +e.target.value;
        persist();
        spending();
      }
    };
    spending();
    function alarms() {
      const out = el("#alarms");
      out.replaceChildren();
      fuel.reminders.forEach((r, i) =>
        btn(out, r + " · Remove", () => {
          fuel.reminders.splice(i, 1);
          persist();
          alarms();
        }),
      );
    }
    el("#remind").onclick = () => {
      if (!el("#at").value) return;
      const r = el("#at").value + " " + el("#kind").value;
      if (!fuel.reminders.includes(r)) fuel.reminders.push(r);
      fuel.reminders.sort();
      persist();
      alarms();
    };
    alarms();
    const tick = () => {
      if (valid())
        el("#due").textContent = fuel.reminders
          .filter((r) => r.startsWith(new Date().toTimeString().slice(0, 5)))
          .join(" · ");
    };
    const timer = setInterval(tick, 5000);
    tick();
    for (const days of [7, 30])
      for (const back of [0, days]) {
        const span = period(meals, PulseCore.day(date, -back), days),
          sum = totals(span);
        text(
          el("#history"),
          (back ? "Prior " : "Last ") +
            days +
            " days · " +
            span.length +
            " meals · " +
            sum.calories +
            " kcal · " +
            sum.protein +
            " g protein",
        );
      }
    return () => {
      observer.disconnect();
      clearInterval(timer);
    };
  };
})();
