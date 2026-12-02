"use strict";

(async function () {
  const get = id => document.getElementById(id);
  const db = window.supabaseClient;
  const loading = get("exerciseLoading");
  const plans = ["beginner", "pro", "premium"];
  const requested = new URLSearchParams(location.search).get("plan");
  const centerPath = plan => "exercises.html" + (plans.includes(plan) ? "?plan=" + plan : "");
  const label = value => value[0].toUpperCase() + value.slice(1);
  const dateKey = date => [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part, index) => String(part).padStart(index === 0 ? 4 : 2, "0")).join("-");
  const today = dateKey(new Date());
  const previousDay = days => {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return date;
  };
  const weekStart = dateKey(previousDay(6));
  const stats = ["calories", "protein", "carbs", "fat"];
  const goals = { muscle: "Build muscle", fat_loss: "Lose fat", strength: "Get stronger", fitness: "Improve fitness", maintain: "Maintain weight" };
  let userId;
  let profile;
  let tier;
  let performance = "";
  let recoveryAdvice = "";
  const entries = new Map();

  function el(tag, value) {
    const node = document.createElement(tag);
    if (value !== undefined) node.textContent = value;
    return node;
  }

  function setStatus(id, text) {
    get(id).textContent = text;
  }

  function loadScript(file) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = file;
      script.onload = resolve;
      script.onerror = () => reject(new Error("Could not load " + file));
      document.body.append(script);
    });
  }

  async function accessFor(plan) {
    const { data, error } = await db.rpc("bodymode_can_open_course", { requested_plan: plan });
    if (error) throw error;
    return data === true;
  }

  function profileComplete(answers) {
    return answers && goals[answers.goal] && ["gym", "home", "both"].includes(answers.location) &&
      ["beginner", "intermediate", "advanced"].includes(answers.experience) &&
      Number(answers.days) >= 1 && Number(answers.days) <= 7 && Number(answers.duration) > 0 &&
      Number(answers.meals) >= 2 && Number(answers.meals) <= 6 &&
      ["anything", "vegetarian", "vegan", "halal"].includes(answers.diet);
  }

  const dietMeals = {
    anything: [["Greek yogurt, oats and berries", "Greek yogurt|Oats|Berries"], ["Chicken, brown rice and greens", "Chicken|Brown rice|Leafy greens"], ["Salmon, potatoes and vegetables", "Salmon|Potatoes|Mixed vegetables"]],
    vegetarian: [["Greek yogurt, oats and berries", "Greek yogurt|Oats|Berries"], ["Lentils, brown rice and greens", "Lentils|Brown rice|Leafy greens"], ["Eggs, potatoes and vegetables", "Eggs|Potatoes|Mixed vegetables"]],
    vegan: [["Soy yogurt, oats and berries", "Soy yogurt|Oats|Berries"], ["Lentils, brown rice and greens", "Lentils|Brown rice|Leafy greens"], ["Tofu, potatoes and vegetables", "Tofu|Potatoes|Mixed vegetables"]],
    halal: [["Plain yogurt, oats and berries", "Plain yogurt|Oats|Berries"], ["Halal-certified chicken, brown rice and greens", "Halal-certified chicken|Brown rice|Leafy greens"], ["Lentils, potatoes and vegetables", "Lentils|Potatoes|Mixed vegetables"]]
  };

  function mealSuggestions() {
    const count = Number(profile.meals);
    const main = dietMeals[profile.diet].slice(0, Math.min(count, 3));
    const snacks = [["Apple and nuts", "Apples|Nuts"], ["Hummus and carrots", "Hummus|Carrots"], ["Banana and oat toast", "Bananas|Whole-grain bread"]];
    return main.concat(snacks.slice(0, Math.max(count - main.length, 0)));
  }

  async function readEntries(kinds) {
    const results = await Promise.all(kinds.map(async kind => {
      let query = db.from("training_center_entries").select("kind,entry_key,payload")
        .eq("user_id", userId).eq("kind", kind);
      if (kind === "meal") query = query.gte("entry_key", tier === "beginner" ? today : weekStart);
      if (kind === "measurement") query = query.gte("entry_key", dateKey(previousDay(89)));
      if (kind === "recovery") query = query.gte("entry_key", weekStart);
      const { data, error } = await query.order("entry_key", { ascending: false }).limit(500);
      if (error) throw error;
      return data;
    }));
    for (const row of results.flat()) entries.set(row.kind + ":" + row.entry_key, row);
  }

  async function save(kind, key, payload) {
    const row = { user_id: userId, kind, entry_key: key, payload };
    const { error } = await db.from("training_center_entries").upsert(row, { onConflict: "user_id,kind,entry_key" });
    if (error) throw error;
    entries.set(kind + ":" + key, row);
  }

  async function remove(kind, key) {
    const { error } = await db.from("training_center_entries").delete()
      .eq("user_id", userId).eq("kind", kind).eq("entry_key", key);
    if (error) throw error;
    entries.delete(kind + ":" + key);
  }

  function rows(kind) {
    return [...entries.values()].filter(row => row.kind === kind);
  }

  function bindSave(id, statusId, action) {
    const form = get(id);
    form.addEventListener("submit", async event => {
      event.preventDefault();
      const button = form.querySelector('button[type="submit"]');
      if (button.disabled) return;
      button.disabled = true;
      setStatus(statusId, "Saving…");
      try {
        await action(new FormData(form), form);
        setStatus(statusId, "Saved.");
      } catch (error) {
        console.error("Training center save:", error);
        setStatus(statusId, "Could not save. Your input is still here. Try again.");
      } finally {
        button.disabled = false;
      }
    });
  }

  function numericFields(required) {
    return stats.map(key => `<label>${label(key)}${key === "calories" ? " (kcal)" : " (g)"}<input name="${key}" type="number" min="0" max="20000" step="0.1" ${required ? "required" : ""}></label>`).join("");
  }

  function macros(form, optional = false) {
    return Object.fromEntries(stats.map(key => {
      const value = form.get(key);
      return [key, optional && value === "" ? null : Number(value)];
    }));
  }

  function renderNutrition() {
    get("training-nutrition").innerHTML = `
      <h2>Daily nutrition</h2>
      <p id="calorie-summary" class="training-calorie-summary"></p>
      <progress id="calorie-progress" aria-label="Daily calorie target progress" hidden></progress>
      <div id="macro-summary" class="training-macro-summary"></div>
      <details><summary>Meal plan and nutrition log</summary><p id="meal-profile"></p><ul id="meal-ideas"></ul>
      <details><summary>Set your own daily calorie and macro targets</summary>
        <form id="targets-form"><div class="training-fields">${numericFields(false)}</div><button type="submit">Save targets</button></form>
      </details>
      <h3>Log a meal</h3>
      <form id="meal-form"><label>Meal name<input name="name" required maxlength="90"></label>
        <div class="training-fields">${numericFields(true)}</div><button type="submit">Save meal</button>
      </form>
      <p id="nutrition-status" class="training-status" role="status"></p>
      <h3>Today’s totals</h3><p id="meal-totals" class="training-totals"></p><ul id="logged-meals"></ul>
      ${tier !== "beginner" ? '<h3>Seven-day nutrition log</h3><ul id="meal-week"></ul>' : ""}</details>`;

    setStatus("meal-profile", goals[profile.goal] + " · " + profile.meals + " meals per day. Pick meals that fit your preferences and enter the values from your portion or food label.");
    for (const [meal] of mealSuggestions()) get("meal-ideas").append(el("li", meal));

    const existing = entries.get("targets:daily")?.payload;
    if (existing) for (const key of stats) get("targets-form").elements[key].value = existing[key] ?? "";
    bindSave("targets-form", "nutrition-status", async values => {
      await save("targets", "daily", macros(values, true));
      updateMealLog();
    });
    bindSave("meal-form", "nutrition-status", async (values, form) => {
      const name = values.get("name").trim();
      if (!name) throw new Error("Enter a meal name");
      const key = form.dataset.pendingKey || (form.dataset.pendingKey = today + ":" + crypto.randomUUID());
      await save("meal", key, { name, ...macros(values) });
      delete form.dataset.pendingKey;
      form.reset();
      updateMealLog();
    });
    updateMealLog();
  }

  function totalsFor(day) {
    const meals = rows("meal").filter(row => row.entry_key.startsWith(day + ":"));
    const totals = Object.fromEntries(stats.map(key => [key, meals.reduce((sum, row) => sum + (Number(row.payload[key]) || 0), 0)]));
    return { meals, totals };
  }

  function displayMacros(totals, targets = {}) {
    return stats.map(key => {
      const unit = key === "calories" ? "kcal" : "g";
      const target = targets[key] == null ? "" : " / " + targets[key];
      return label(key) + " " + Math.round(totals[key] * 10) / 10 + target + " " + unit;
    }).join(" · ");
  }

  function updateMealLog() {
    const { meals, totals } = totalsFor(today);
    const targets = entries.get("targets:daily")?.payload;
    setStatus("meal-totals", displayMacros(totals, targets));
    const calorieTarget = Number(targets?.calories) || 0;
    const calories = Math.round(totals.calories).toLocaleString();
    setStatus("calorie-summary", calories + (calorieTarget ? " / " + calorieTarget.toLocaleString() : "") + " kcal");
    const progress = get("calorie-progress");
    progress.hidden = !calorieTarget;
    if (calorieTarget) {
      progress.max = calorieTarget;
      progress.value = Math.min(totals.calories, calorieTarget);
    }
    get("macro-summary").replaceChildren(...["protein", "carbs", "fat"].map(key => {
      const macro = el("div");
      macro.append(el("span", label(key)), el("strong", Math.round(totals[key] * 10) / 10 + " g"));
      return macro;
    }));
    get("logged-meals").replaceChildren(...meals.map(row => {
      const item = el("li");
      item.className = "training-entry";
      const button = el("button", "Remove");
      button.type = "button";
      button.setAttribute("aria-label", "Remove " + row.payload.name);
      button.addEventListener("click", async () => {
        button.disabled = true;
        try {
          await remove("meal", row.entry_key);
          updateMealLog();
          setStatus("nutrition-status", "Meal removed.");
        } catch {
          button.disabled = false;
          setStatus("nutrition-status", "Could not remove the meal. Try again.");
        }
      });
      item.append(el("span", row.payload.name + " · " + row.payload.calories + " kcal"), button);
      return item;
    }));
    const week = get("meal-week");
    if (week) week.replaceChildren(...Array.from({ length: 7 }, (_, index) => {
      const day = previousDay(index);
      const { totals, meals } = totalsFor(dateKey(day));
      return el("li", day.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }) + " · " +
        (meals.length ? displayMacros(totals) : "Nothing logged"));
    }));
  }

  function renderPerformance() {
    if (tier === "beginner") return;
    get("training-performance").innerHTML = `
      <h3>Body weight trend</h3>
      <form id="measurement-form"><div class="training-fields"><label>Weight (kg)<input name="weight" type="number" min="20" max="800" step=".1" required></label></div>
        <button type="submit">Save today’s weight</button>
      </form>
      <p id="measurement-status" class="training-status" role="status"></p><div id="measurement-trend"></div>
      ${tier === "premium" ? '<h3>Training load</h3><p id="training-load" role="status">Loading recent sets…</p>' : ""}`;
    const existing = entries.get("measurement:" + today);
    if (existing) get("measurement-form").elements.weight.value = existing.payload.weight;
    bindSave("measurement-form", "measurement-status", async values => {
      await save("measurement", today, { weight: Number(values.get("weight")) });
      updateWeightTrend();
    });
    updateWeightTrend();
    if (tier === "premium") {
      window.addEventListener("bodymode:workoutsetchanged", updateLoad);
      updateLoad();
    }
  }

  function updateWeightTrend() {
    const data = rows("measurement").sort((a, b) => a.entry_key.localeCompare(b.entry_key));
    const plot = get("measurement-trend");
    if (!data.length) {
      plot.textContent = "Your weight history will appear here after you log a measurement.";
      return;
    }
    const recent = data.slice(-14);
    const weights = recent.map(row => Number(row.payload.weight));
    const min = Math.min(...weights) - 1;
    const max = Math.max(...weights) + 1;
    const chart = el("ul");
    chart.className = "training-chart";
    for (const row of recent) {
      const item = el("li", row.entry_key + " · " + row.payload.weight + " kg ");
      const bar = el("meter");
      bar.min = min;
      bar.max = max;
      bar.value = row.payload.weight;
      bar.setAttribute("aria-label", row.entry_key + ": " + row.payload.weight + " kilograms");
      item.append(bar);
      chart.append(item);
    }
    plot.replaceChildren(chart);
  }

  let loadRequest = 0;
  async function updateLoad() {
    const current = ++loadRequest;
    try {
      const cutoff = previousDay(13);
      cutoff.setHours(0, 0, 0, 0);
      const rows = [];
      for (let offset = 0; ; offset += 500) {
        const { data, error } = await db.from("workout_sets").select("id,weight_kg,reps,completed_at")
          .eq("user_id", userId).gte("completed_at", cutoff.toISOString())
          .order("completed_at", { ascending: false }).order("id", { ascending: false }).range(offset, offset + 499);
        if (error) throw error;
        if (current !== loadRequest) return;
        rows.push(...data);
        if (data.length < 500) break;
      }
      const summary = start => {
        const sets = rows.filter(row => (dateKey(new Date(row.completed_at)) >= weekStart) === start);
        return { sets: sets.length, load: sets.reduce((sum, row) => sum + (Number(row.weight_kg) || 0) * (Number(row.reps) || 0), 0) };
      };
      const week = summary(true), prior = summary(false);
      performance = `Last seven days: ${week.sets} sets and ${Math.round(week.load)} kg total logged load. Previous seven days: ${prior.sets} sets and ${Math.round(prior.load)} kg.`;
      setStatus("training-load", performance);
    } catch (error) {
      if (current === loadRequest) setStatus("training-load", "Could not load training volume.");
      console.error("Training center volume:", error);
    }
  }

  function renderPremium() {
    if (tier !== "premium") return;
    const section = get("training-premium");
    section.hidden = false;
    section.innerHTML = `
      <h2>Recovery, groceries and calisthenics</h2>
      <h3>Today’s recovery check-in</h3>
      <form id="recovery-form"><div class="training-fields">
        <label>Hours slept<input name="sleep" type="number" min="0" max="24" step=".5" required></label>
        <label>Energy<select name="energy" required><option value="">Choose</option><option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option></select></label>
        <label>Soreness<select name="soreness" required><option value="">Choose</option><option value="low">Low</option><option value="moderate">Moderate</option><option value="high">High</option></select></label>
      </div><p><label><input name="lighter" type="checkbox"> Use one fewer planned set per exercise today</label></p><button type="submit">Save check-in</button></form>
      <p id="recovery-status" class="training-status" role="status"></p><p id="recovery-advice"></p>
      <h3>Grocery checklist</h3><ul id="training-groceries"></ul><p id="grocery-status" class="training-status" role="status"></p>
      <h3>Calisthenics practice</h3><p id="skill-suggestion"></p>
      <form id="skill-form"><div class="training-fields">
        <label>Movement<select name="movement"><option>Incline push-up</option><option>Bodyweight squat</option><option>Dead bug</option><option>Push-up</option><option>Assisted pull-up</option><option>Split squat</option></select></label>
        <label>Clean reps<input name="reps" type="number" min="1" max="500" required></label>
      </div><button type="submit">Save practice</button></form>
      <p id="skill-status" class="training-status" role="status"></p><ul id="skill-history"></ul>`;
    const recovery = entries.get("recovery:" + today)?.payload;
    if (recovery) for (const key of ["sleep", "energy", "soreness"]) get("recovery-form").elements[key].value = recovery[key];
    if (recovery) get("recovery-form").elements.lighter.checked = Boolean(recovery.lighter);
    bindSave("recovery-form", "recovery-status", async values => {
      await save("recovery", today, { sleep: Number(values.get("sleep")), energy: values.get("energy"), soreness: values.get("soreness"), lighter: values.get("lighter") === "on" });
      updateRecovery();
    });
    updateRecovery();

    const ingredients = [...new Set(mealSuggestions().flatMap(([, list]) => list.split("|")))];
    for (const ingredient of ingredients) {
      const item = el("li");
      const text = el("label");
      const box = el("input");
      box.type = "checkbox";
      box.checked = Boolean(entries.get("grocery:" + ingredient)?.payload.checked);
      box.addEventListener("change", async () => {
        const checked = box.checked;
        box.disabled = true;
        try {
          await save("grocery", ingredient, { checked });
          setStatus("grocery-status", "Checklist saved.");
        } catch {
          box.checked = !checked;
          setStatus("grocery-status", "Could not save this item. Try again.");
        } finally {
          box.disabled = false;
        }
      });
      text.append(box, " " + ingredient);
      item.append(text);
      get("training-groceries").append(item);
    }

    const beginner = profile.experience === "beginner";
    const movement = beginner ? "Incline push-up" : profile.location === "home" ? "Push-up" : "Assisted pull-up";
    get("skill-form").elements.movement.value = movement;
    setStatus("skill-suggestion", "Start with " + movement.toLowerCase() + " and stop while you can still repeat the movement with control.");
    bindSave("skill-form", "skill-status", async (values, form) => {
      const key = form.dataset.pendingKey || (form.dataset.pendingKey = today + ":" + crypto.randomUUID());
      await save("skill", key, { movement: values.get("movement"), reps: Number(values.get("reps")), loggedAt: new Date().toISOString() });
      delete form.dataset.pendingKey;
      form.reset();
      form.elements.movement.value = movement;
      updateSkills();
    });
    updateSkills();
  }

  function updateSkills() {
    const recent = rows("skill").sort((a, b) => String(b.payload.loggedAt).localeCompare(String(a.payload.loggedAt))).slice(0, 12);
    get("skill-history").replaceChildren(...recent.map(row => el("li", row.entry_key.slice(0, 10) + " · " + row.payload.movement + " · " + row.payload.reps + " reps")));
  }

  function updateRecovery() {
    const daily = entries.get("recovery:" + today)?.payload;
    recoveryAdvice = !daily ? "" : daily.energy === "low" || daily.soreness === "high" || daily.sleep < 6
      ? "Your check-in suggests taking it easier today. Consider one fewer set per movement, or choose the rest option if you need it."
      : "Your check-in supports following the planned session. Keep a few reps in reserve and adjust after your warm-up.";
    setStatus("recovery-advice", recoveryAdvice || "Log sleep, energy, and soreness to get a suggested training adjustment.");
    const lighter = daily?.lighter === true;
    if (window.BodyModeTrainingLighter !== lighter) {
      window.BodyModeTrainingLighter = lighter;
      window.BodyModeWorkout?.render();
    }
  }

  function coachFallback(prompt) {
    if (tier === "premium" && recoveryAdvice && /rest|sleep|recover|fatig|sore/i.test(prompt)) return recoveryAdvice;
    if (/meal|food|diet|nutrition/i.test(prompt)) return "A meal idea from your plan: " + mealSuggestions()[0][0] + ". Use your own portions and log the values from your labels.";
    if (tier === "premium" && performance && /progress|volume|load/i.test(prompt)) return performance;
    return "Your profile calls for " + profile.days + " sessions a week, about " + profile.duration + " minutes each. Start with the selected day’s warm-up, use controlled reps, and check the workout log before changing your load.";
  }

  function renderCoach() {
    get("training-coach").innerHTML = `
      <details class="training-coach-disclosure"><summary>
        <strong>${tier === "premium" ? "Adaptive AI coach" : "AI Personal Coach"}</strong>
        <span>Training recommendations</span></summary>
      <p>Ask about your workout, nutrition, or progress. Your question is sent with your training preferences${tier === "premium" ? ", recovery guidance, and recent training totals" : ""} when the online coach is available.</p>
      <form id="coach-center-form"><label for="coach-center-question">Your question</label><textarea id="coach-center-question" name="question" required maxlength="1500"></textarea>
      <p><button type="submit">Ask coach</button></p></form>
      <p id="coach-center-status" class="training-status" role="status"></p><div id="coach-center-thread" role="log" aria-label="Coach conversation"></div></details>`;
    const history = [];
    const form = get("coach-center-form");
    form.addEventListener("submit", async event => {
      event.preventDefault();
      const input = form.elements.question;
      const question = input.value.trim();
      const submit = form.querySelector("button");
      if (!question || submit.disabled) return;
      submit.disabled = true;
      input.readOnly = true;
      const thread = get("coach-center-thread");
      thread.append(el("p", "You: " + question));
      setStatus("coach-center-status", "Preparing a reply…");
      const preference = `Goal: ${goals[profile.goal]}. Experience: ${profile.experience}. Location: ${profile.location}. ${profile.days} training days per week, ${profile.duration} minutes per session, diet: ${profile.diet}.`;
      const context = [preference, tier === "premium" ? recoveryAdvice : "", tier === "premium" ? performance : ""].filter(Boolean).join(" ");
      try {
        const { data, error } = await db.functions.invoke("ai-coach", { body: {
          question: (question + "\n\nTraining context: " + context).slice(0, 2000),
          history: history.slice(-6)
        } });
        if (error || !data?.reply) throw error || new Error("Coach did not reply");
        thread.append(el("p", "Coach: " + data.reply));
        history.push({ role: "user", content: question }, { role: "assistant", content: data.reply.slice(0, 4000) });
        setStatus("coach-center-status", "");
      } catch {
        thread.append(el("p", "Training guidance: " + coachFallback(question)));
        setStatus("coach-center-status", "Online AI is unavailable. Showing guidance from your training center.");
      } finally {
        submit.disabled = false;
        input.readOnly = false;
        input.value = "";
        input.focus();
      }
    });
  }

  async function renderMusic() {
    get("training-music").innerHTML = `
      <div class="training-music-heading"><div><h2>Spotify</h2><span>Listen while training</span></div><div class="training-actions"><a class="btn secondary" href="music.html">Your playlists</a><button id="training-spotify" type="button">Open player</button></div></div>
      <div id="training-spotify-panel" hidden>
        <iframe id="spotify-player" title="Spotify player" height="352" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>
        <form id="spotify-form"><label for="spotify-url">Spotify track, album, or playlist link</label>
          <div class="training-fields"><input id="spotify-url" type="url" required placeholder="https://open.spotify.com/…"></div><button type="submit">Load link</button>
        </form>
        <p id="spotify-status" role="status"></p><button id="spotify-default" type="button">Beast Mode playlist</button>
        <a id="spotify-open" href="https://open.spotify.com/playlist/37i9dQZF1DX76Wlfdnj7AP" target="_blank" rel="noopener">Open in Spotify</a>
      </div>`;
    const toggle = get("training-spotify");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", "training-spotify-panel");
    toggle.addEventListener("click", async () => {
      const panel = get("training-spotify-panel");
      panel.hidden = !panel.hidden;
      toggle.setAttribute("aria-expanded", String(!panel.hidden));
      toggle.textContent = panel.hidden ? "Open player" : "Close player";
      if (panel.hidden) {
        const player = get("spotify-player");
        player.dataset.src = player.getAttribute("src") || player.dataset.src || "";
        player.removeAttribute("src");
      } else {
        get("spotify-player").src = get("spotify-player").dataset.src || "https://open.spotify.com/embed/playlist/37i9dQZF1DX76Wlfdnj7AP?theme=0";
      }
    });
    await loadScript("spotify-player.js?v=2");
  }

  try {
    const { data, error } = await db.auth.getUser();
    if (error && !isMissingBodyModeSession(error)) throw error;
    if (!data?.user) {
      location.replace("login.html?next=" + encodeURIComponent(centerPath(requested)));
      return;
    }
    userId = data.user.id;
    if (plans.includes(requested)) {
      if (await accessFor(requested)) tier = requested;
    } else {
      for (const plan of [...plans].reverse()) {
        if (!await accessFor(plan)) continue;
        tier = plan;
        break;
      }
    }
    if (!tier) {
      location.replace("billing.html" + (plans.includes(requested) ? "?plan=" + requested : ""));
      return;
    }
    const result = await db.from("fitness_profiles").select("answers").eq("user_id", userId).maybeSingle();
    if (result.error) throw result.error;
    profile = result.data?.answers;
    if (!profileComplete(profile)) {
      location.replace("onboarding.html?plan=" + tier);
      return;
    }

    setStatus("training-tier", label(tier));
    setStatus("training-profile", goals[profile.goal] + " · " + profile.days + " training days per week · " + profile.duration + " minutes per session");
    get("training-edit-profile").href = "onboarding.html?plan=" + tier;
    get("dashboardContent").style.display = "block";
    loading.remove();

    const schedule = (async () => {
      for (const file of ["exercise-library.js", "workout-tracker.js", "workout.js?v=3", "workout-history.js", "personal-records.js"]) await loadScript(file);
    })().catch(error => {
      console.error(error);
      setStatus("workoutPlanSection", "The workout tools could not load. Refresh to try again.");
    });

    const kinds = ["meal", "targets"];
    if (tier !== "beginner") kinds.push("measurement");
    if (tier === "premium") kinds.push("recovery", "grocery", "skill");
    try {
      await readEntries(kinds);
      renderNutrition();
      renderPerformance();
      renderPremium();
    } catch (error) {
      console.error(error);
      setStatus("training-nutrition", "Saved training-center entries could not be loaded. Refresh to try again.");
    }
    renderCoach();
    await Promise.all([schedule, renderMusic()]);
  } catch (error) {
    console.error("Training center:", error);
    if (loading.isConnected) loading.textContent = "We could not confirm your training access. Refresh to try again.";
    else setStatus("training-music", "Spotify controls could not load. Refresh to try again.");
  }
})();
