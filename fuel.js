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
  // Approximate prepared servings, editable before logging.
  const dishes=[
    ["Chicken maqluba",350,550,32,65,18,"rice, chicken, eggplant"],
    ["Musakhan",250,610,32,53,30,"flatbread, chicken, onion, sumac"],
    ["Mansaf",350,650,37,65,27,"rice, lamb, jameed"],
    ["Chicken shawarma wrap",240,490,32,49,18,"flatbread, chicken, pickles"],
    ["Mujaddara",250,370,13,61,8,"lentils, rice, onion"],
    ["Foul with olive oil",200,290,15,37,9,"fava beans, olive oil, lemon"],
    ["Hummus",100,200,8,16,12,"chickpeas, tahini, lemon"],
    ["Fattoush",180,175,4,22,8,"tomatoes, cucumber, flatbread"],
    ["Labneh & pita",160,340,15,40,13,"labneh, pita"],
    ["Lentil soup",300,215,12,32,4,"lentils, carrots, cumin"],
    ["Shakshuka",260,280,16,14,18,"eggs, tomatoes, peppers"],
    ["Falafel pita",230,490,17,65,18,"falafel, pita, tahini"]
  ].map(([name,grams,calories,protein,carbs,fat,ingredients])=>({name,grams,calories,protein,carbs,fat,ingredients}));
  function closest(pool,target){
    const distance=m=>keys.reduce((v,k)=>v+(target[k]>0?Math.abs(m[k]-target[k])/target[k]:0),0);
    return pool.filter(m=>m.name!==target.name).sort((a,b)=>distance(a)-distance(b));
  }
  globalThis.Fuel = { totals, period, dishes, closest };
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
    const kitchen=document.createElement("details");
    panel.append(kitchen);
    kitchen.innerHTML='<summary>Arabic kitchen · Swap & prep</summary><p>Estimates per serving. Recipes vary. Check ingredients, portions and allergies before saving.</p><label>Dish<select id=dish></select></label><label>Your portion (g)<input id=portion type=number min=1 max=2000></label><div id=dishDetails></div><button id=suggest>What can I eat now?</button><div id=remainingMeals></div><label>Prep servings<input id=batch type=number min=1 max=30 value=3></label><button id=prep>Add to prep list</button><div id=prepList></div><label><input type=checkbox id=ramadan> Ramadan schedule</label><div id=fasting></div>';
    const menu=el("#dish"), portion=el("#portion");
    dishes.forEach((m,i)=>menu.add(new Option(m.name,i)));
    function offer(host,m){
      btn(host,m.name+" · "+m.grams+" g · "+m.calories+" kcal · "+m.protein+" g protein",()=>fill(m));
    }
    function refreshDish(){
      const dish=dishes[+menu.value],out=el("#dishDetails");
      out.replaceChildren();
      if(!portion.value||!portion.checkValidity())return;
      const m={...dish,grams:+portion.value,...totals([dish],dish.grams/+portion.value)};
      text(out,dish.ingredients+" · tap to review macros before saving");
      offer(out,m);text(out,"Similar servings by calories and macros");
      closest(dishes,m).slice(0,3).forEach(v=>offer(out,v));
    }
    menu.onchange=()=>{portion.value=dishes[+menu.value].grams;refreshDish()};
    portion.oninput=refreshDish;menu.onchange();
    el("#suggest").onclick=()=>{
      const out=el("#remainingMeals");out.replaceChildren();
      const left=Object.fromEntries(keys.map(k=>[k,Math.max(0,(+db.targets?.[k]||0)-current[k])]));
      if(!left.calories)return text(out,"No remaining calorie target available. Choose a dish manually.");
      const list=closest(dishes.filter(m=>m.calories<=left.calories),left);
      if(!list.length)text(out,"No whole serving matches. Adjust the portion above.");
      list.slice(0,3).forEach(m=>offer(out,m));
    };
    const prep=fuel.prep??=[];
    function prepList(){
      const host=el("#prepList");host.replaceChildren();
      const batches=[];
      prep.forEach(([i,count,grams],j)=>{
        const dish=dishes[i], size=grams||dish.grams;
        const serving={...dish,grams:size,...totals([dish],dish.grams/size)};
        batches.push(totals([dish],dish.grams/(size*count)));
        text(host,count+" × "+dish.name+" · "+size+" g each · "+count*size+" g total");
        btn(host,"Review one portion · "+serving.calories+" kcal",()=>fill(serving));
        btn(host,"Remove "+dish.name,()=>{prep.splice(j,1);persist();prepList()});
      });
      const ingredients=[...new Set(prep.flatMap(([i])=>dishes[i].ingredients.split(", ")))];
      const checked=fuel.purchased??={};
      for(const item of Object.keys(checked))if(!ingredients.includes(item))delete checked[item];
      if(!prep.length)return;
      const total=totals(batches);
      text(host,"Batch estimate · "+total.calories+" kcal · "+total.protein+" g protein · "+total.carbs+" g carbs · "+total.fat+" g fat");
      const heading=text(host,"");
      const update=()=>heading.textContent="Shopping list · "+ingredients.filter(item=>checked[item]).length+" / "+ingredients.length;
      update();
      for(const item of ingredients){
        const label=document.createElement("label"),box=document.createElement("input");
        box.type="checkbox";box.checked=!!checked[item];
        box.onchange=()=>{checked[item]=box.checked;update();persist()};
        label.append(box," "+item);host.append(label);
      }
    }
    el("#prep").onclick=()=>{
      const n=el("#batch");
      if(!n.value||!portion.value)return note("Enter servings and portion weight.");
      if(!n.reportValidity()||!portion.reportValidity())return;
      prep.push([+menu.value,+n.value,+portion.value]);prepList();persist();
    };
    prepList();
    function schedule(){
      const host=el("#fasting");host.replaceChildren();
      if(!fuel.ramadan)return;
      text(host,"Enter your own local times. These are planning notes, not prayer times.");
      for(const label of ["Suhoor","Iftar","Training"]){
        const field=document.createElement("input");field.type="time";field.value=fuel[label]||"";
        field.setAttribute("aria-label",label);field.onchange=()=>{fuel[label]=field.value;persist()};text(host,label);host.append(field);
      }
    }
    el("#ramadan").checked=!!fuel.ramadan;
    el("#ramadan").onchange=e=>{fuel.ramadan=e.target.checked;schedule();persist()};schedule();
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
