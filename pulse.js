(() => {
  const C = PulseCore,
    labels = [
      "Smart workout",
      "Nutrition",
      "Weekly report",
      "Challenges",
      "Body measurements",
      "Compare photos",
      "3D muscle map",
      "Coach",
      "Progress",
      "Recovery",
      "Score",
      "Share",
      "My day",
    ];
  let dialog,
    dispose,
    rows = [],
    owner,
    version = 0;
  function close() {
    version++;
    dispose?.();
    dispose = null;
    dialog?.remove();
    dialog = null;
  }
  function hub() {
    close();
    document.querySelector(".pulse-bar")?.remove();
    document.body.classList.toggle(
      "bm-day",
      !!member && db.pulse?.light === true,
    );
    if (!member || !authReady || ![0, 1, 3, 4, 5, 15].includes(page)) return;
    const host = document.createElement("section");
    host.className = "pulse-bar";
    for (const i of page === 0
      ? [12, ...(db.pulse?.pins || [0, 1, 10])]
      : page === 5
        ? [1, 2]
        : page === 3
          ? [2, 6, 4]
          : [0, 1, 2, 10]) {
      let button = document.createElement("button");
      button.textContent = labels[i];
      button.onclick = () => open(i);
      host.append(button);
    }
    main.prepend(host);
  }
  window.pulseHub = hub;
  window.openPulse = (tab) => {
    if (member && authReady && Number.isInteger(tab) && labels[tab]) return open(tab);
  };
  const num = (k, label, max = 9999, min = 0) =>
    `<label>${label}<input required type=number step=any min="${min}" max="${max}" name="${k}"></label>`;
  async function open(tab) {
    close();
    owner = member.id;
    const stamp = version;
    const data = (db.pulse ??= {}),
      date = today(),
      valid = () => version === stamp && owner === member?.id;
    dialog = document.createElement("dialog");
    dialog.className = "bm-pulse";
    dialog.dataset.theme = data.theme || "Gold";
    dialog.setAttribute("aria-label", labels[tab]);
    dialog.innerHTML =
      '<header><strong>BODY MODE</strong><button aria-label="Close">×</button></header><nav></nav><h2>' +
      labels[tab] +
      "</h2><section></section><p role=status></p><footer><button>Switch to " +
      (data.light ? "dark" : "light") +
      " mode</button></footer>";
    document.body.append(dialog);
    const pop = dialog,
      el = (s) => pop.querySelector(s),
      body = el("section"),
      note = (s) => {
        if (valid()) el("p[role=status]").textContent = s;
      };
    el("header button").onclick = close;
    pop.oncancel = (e) => {
      e.preventDefault();
      close();
    };
    labels.forEach((name, i) => {
      let a = document.createElement("button");
      a.textContent = name;
      a.disabled = tab === i;
      a.onclick = () => open(i);
      el("nav").append(a);
    });
    const jump = document.createElement("select");
    jump.setAttribute("aria-label", "All tools");
    labels.forEach((name, i) => jump.add(new Option(name, String(i))));
    jump.value = String(tab);
    jump.onchange = () => open(+jump.value);
    el("header strong").after(jump);
    pop.showModal();
    pop.onkeydown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
    };
    el("nav button:disabled")?.scrollIntoView({
      block: "nearest",
      inline: "center",
    });
    function persist() {
      save();
      if (!storageOK)
        note("Device storage unavailable. Changes may not persist.");
    }
    el("footer button").onclick = () => {
      data.light = !data.light;
      persist();
      document.body.classList.toggle("bm-day", data.light);
      open(tab);
    };
    function form(fn) {
      el("form").onsubmit = async (e) => {
        e.preventDefault();
        const b = e.submitter;
        b.disabled = true;
        try {
          await fn(Object.fromEntries(new FormData(e.target)));
        } catch (err) {
          note(err.message);
        } finally {
          b.disabled = false;
        }
      };
    }
    if ([0, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12].includes(tab)) {
      body.textContent = "Loading your training log…";
      try {
        let all = [];
        for (let offset = 0; offset < 10000; offset += 500) {
          const part = ok(
            await authClient
              .from("workout_sets")
              .select("exercise_name,reps,weight_kg,completed_at,id,session_id,set_number")
              .eq("user_id", owner)
              .order("completed_at", { ascending: false })
              .order("id", { ascending: false })
              .range(offset, offset + 499),
          );
          if (!valid()) return;
          all.push(...part);
          if (part.length < 500) break;
        }
        rows = all.map((r) => ({
          ...r,
          date: new Date(r.completed_at).toLocaleDateString("sv-SE"),
        }));
        if (rows.length === 10000) note("Based on the latest 10,000 sets.");
      } catch {
        if (!valid()) return;
        rows = [];
        note("Could not load your history. Reopen to retry.");
        if (tab !== 0 && tab !== 7) {
          body.textContent = "Training log unavailable.";
          return;
        }
      }
    }
    body.replaceChildren();
    const week = C.report(rows, date);
    if (tab === 12)
      mountDay({ body, data, rows, date, persist, open, labels, note });
    if (tab === 11) mountSquad({ body, rows, date, data, valid, note });
    if (tab >= 8 && tab <= 10)
      dispose = mountJourney({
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
      });
    if (tab === 7)
      dispose = mountCoach({
        body,
        el,
        data,
        rows,
        valid,
        persist,
        date,
        photo,
      });
    if (tab === 0)
      dispose = mountGym({ body, el, data, date, rows, persist, valid, note });
    if (tab === 2) {
      const meals = (db.meals || []).filter(
        (m) => m.date >= C.day(date, -6) && m.date <= date,
      );
      body.innerHTML =
        "<p>" +
        C.day(date, -6) +
        " — " +
        date +
        "</p><div class=pulse-stat>" +
        week.days +
        " training days · " +
        week.sets +
        " sets<br>" +
        week.volume.toLocaleString() +
        " kg lifted</div><p>" +
        week.streak +
        " day workout streak · " +
        meals.length +
        " meals logged</p><h3>Personal bests</h3>" +
        (week.records
          .map(
            ([name, n, unit]) =>
              "<article>★ " + esc(name) + " · " + n + " " + unit + "</article>",
          )
          .join("") ||
          "<p>Beat a previous load or bodyweight rep count to earn a record.</p>") +
        "<h3>Daily sets</h3>" +
        Array.from({ length: 7 }, (_, i) => {
          const day = C.day(date, i - 6),
            count = rows.filter((r) => r.date === day).length;
          return (
            "<p>" +
            day.slice(5) +
            ' <progress max="' +
            Math.max(1, week.sets) +
            '" value="' +
            count +
            '"></progress> ' +
            count +
            "</p>"
          );
        }).join("");
    }
    if (tab === 2) {
      const prior=C.report(rows,C.day(date,-7));
      const compare=document.createElement("article");
      compare.className="set-progress";
      compare.innerHTML='<strong>Weekly training goal</strong><label>Days per week<select id=weeklyDays></select></label><progress aria-label="Training day progress"></progress><output></output><strong>Compared with the previous 7 days</strong>';
      const select=compare.querySelector("select");
      for(let n=1;n<=7;n++)select.add(new Option(String(n),String(n)));
      select.value=String(data.weeklyDays||3);
      function updateGoal(){
        const goal=+select.value,bar=compare.querySelector("progress");
        bar.max=goal;bar.value=Math.min(goal,week.days);
        compare.querySelector("output").textContent=week.days+" / "+goal+" days · "+
          (week.days>=goal?"Goal reached":(goal-week.days)+" remaining");
      }
      select.onchange=()=>{data.weeklyDays=+select.value;persist();updateGoal()};
      updateGoal();
      for(const [key,label] of [["days","Training days"],["sets","Sets"],["volume","Kg lifted"]]){
        const line=document.createElement("div"),delta=week[key]-prior[key];
        line.textContent=label+" · "+prior[key].toLocaleString()+" → "+week[key].toLocaleString()+" ("+(delta>0?"+":"")+delta.toLocaleString()+")";
        compare.append(line);
      }
      body.querySelector(".pulse-stat").after(compare);
    }
    if (tab === 3) {
      const challenge = data.challenge;
      body.innerHTML =
        "<p>Log a workout, meal or water on any day to count it. Rest days are welcome.</p>";
      if (challenge) {
        const active = new Set(
          [
            ...rows,
            ...(db.meals || []),
            ...Object.entries(data.water || {})
              .filter(([, v]) => v > 0)
              .map(([date]) => ({ date })),
          ]
            .map((r) => r.date)
            .filter(
              (d) =>
                d >= challenge.date &&
                d <= date &&
                d < C.day(challenge.date, challenge.n),
            ),
        );
        body.innerHTML +=
          "<article>" +
          active.size +
          " / " +
          challenge.n +
          " active days · " +
          challenge.date +
          " to " +
          C.day(challenge.date, challenge.n - 1) +
          '<br><progress max="' +
          challenge.n +
          '" value="' +
          active.size +
          '"></progress></article>';
      }
      for (const n of [7, 30, 90]) {
        const b = document.createElement("button");
        b.textContent = "Start " + n + " days";
        b.onclick = () => {
          if (challenge && !confirm("Replace the current challenge?")) return;
          data.challenge = { n, date };
          persist();
          open(tab);
        };
        body.append(b);
      }
    }
    if (tab === 4) {
      body.innerHTML =
        "<p>Saved on this device for this account. A new entry replaces today’s values.</p><form>" +
        ["Waist", "Chest", "Hips"]
          .map((k) => num(k, k + " (cm)", 350, 1))
          .join("") +
        "<button>Save measurements</button></form>";
      const map=document.createElement("div");
      map.className="tape-map";
      map.innerHTML='<svg viewBox="0 0 220 215" role="img" aria-label="Body measurements"><circle cx="68" cy="23" r="17" fill="currentColor"/><path fill="currentColor" d="M43 44Q68 38 93 44L115 118 103 122 86 78 83 101 91 127 86 209 69 209 68 139 64 209 48 209 44 127 52 101 49 78 33 122 21 118Z"/>'+["Chest","Waist","Hips"].map((k,i)=>'<g transform="translate(0 '+(63+30*i)+')"><path stroke="#f2b840" stroke-width="3" d="M40 0H130"/><text x="135" y="5" fill="currentColor">'+k+'</text></g>').join("")+'</svg>';
      body.prepend(map);
      for(const k of ["Upper arm","Thigh","Calf"]){
        const label=document.createElement("label");
        label.textContent=k+" (cm, optional)";
        label.innerHTML+='<input type=number step=any min=1 max=350 name="'+k+'">';
        el("form button").before(label);
      }
      for(const input of el("form").querySelectorAll("input"))input.value=data.sizes?.[date]?.[input.name]||"";
      for (const [day, v] of Object.entries(data.sizes || {})
        .sort()
        .reverse()) {
        let a = document.createElement("article");
        a.textContent =
          day +
          " · Waist " +
          v.Waist +
          " · Chest " +
          v.Chest +
          " · Hips " +
          v.Hips +
          " cm "+["Upper arm","Thigh","Calf"].filter(k=>v[k]).map(k=>k+" "+v[k]+" cm").join(" · ");
        let b = document.createElement("button");
        b.textContent = "Remove";
        b.onclick = () => {
          delete data.sizes[day];
          persist();
          open(tab);
        };
        a.append(b);
        body.append(a);
      }
      form((v) => {
        (data.sizes ??= {})[date] = v;
        persist();
        open(tab);
      });
    }
    if (tab === 5) {
      body.innerHTML =
        "<p>Use the same camera height, distance and pose. Choose two photos from your library. They stay on this device and are cleared from this view when you close it.</p><div class=pulse-compare>" +
        ["Before", "After"]
          .map(
            (s) =>
              "<label>" +
              s +
              '<input type=file accept="image/*"><img alt=""></label>',
          )
          .join("") +
        "</div>";
      for (const input of body.querySelectorAll("input"))
        input.onchange = async () => {
          try {
            input.nextSibling.src = await photo(input, 700);
          } catch (e) {
            note(e.message);
          }
        };
    }
    if (tab === 5) {
      const month=date.slice(0,7);
      const stop=mountReel(body,note,valid,{month,...Journey.summary(rows.filter(r=>r.date.startsWith(month)&&r.date<=date))});
      const strip=document.createElement("details");
      strip.innerHTML='<summary>Transformation timeline · Choose photos</summary><p>In selection order. Photos stay in this view only.</p><input aria-label="Timeline photos" type=file multiple accept="image/*"><input aria-label="Timeline position" type=range min=0 max=0 value=0><output></output><img alt="Selected progress photo">';
      body.append(strip);
      const [files,slider]=strip.querySelectorAll("input"),image=strip.querySelector("img");
      let url;
      slider.oninput=()=>{
        if(url)URL.revokeObjectURL(url);
        image.removeAttribute("src");
        const f=files.files[+slider.value];
        if(f&&f.type.startsWith("image/"))image.src=url=URL.createObjectURL(f);
        strip.querySelector("output").textContent=f?(+slider.value+1)+" of "+files.files.length:"";
      };
      files.onchange=()=>{slider.max=Math.max(0,files.files.length-1);slider.value=0;slider.oninput()};
      dispose=()=>{if(url)URL.revokeObjectURL(url);stop?.()};
    }
    if (tab === 6) {
      body.innerHTML =
        "<p>Last 7 days · Each set counts toward every primary region. Drag to rotate.</p><p>Grey 0 · Mint 1–3 · Gold 4–7 · Orange 8+ sets</p><div id=muscles></div>" +
        ["Chest","Back","Shoulders","Arms","Core","Glutes","Legs"].map(k=> {
            const count=week.byMuscle[k]||0;
            const demos=BMDemo.names.filter(n=>C.regions(n).includes(k)).slice(0,4);
            return '<details><summary>'+k+' · '+count+(count===1?' set':' sets')+'</summary>'+demos.map(n=>'<article>'+esc(n)+BMDemo.html(n)+'</article>').join("")+'</details>';
          })
          .join("");
      try {
        const map = await import("/muscles.js");
        if (valid()) dispose = map.draw(el("#muscles"), week.byMuscle);
      } catch {
        note("3D view needs WebGL. Set counts are shown below.");
      }
    }
    if (tab === 1) nutrition();
    function nutrition() {
      const water = (data.water ??= {}),
        ml = water[date] || 0;
      body.innerHTML =
        "<article>Water today · <b>" +
        ml +
        ' ml</b><br><button id=minus>−250 ml</button><button id=plus>+250 ml</button></article><h3>Scan food</h3><p>Choose a meal or barcode photo. The photo stays here until you choose AI estimate. Barcode lookup sends only the code to Open Food Facts.</p><input id=photo type=file accept="image/*"><img id=preview alt=""><button id=ai>AI estimate</button><button id=scan>Read barcode</button><input id=code inputmode=numeric placeholder="Or type barcode" aria-label="Barcode"><button id=lookup>Look up code</button><p>Data from Open Food Facts (ODbL). Estimates can be wrong. Check portions and values before saving.</p><form><label>Meal<input name=name required maxlength=80></label>' +
        Object.entries(metrics)
          .map(([k, label]) => num(k, label))
          .join("") +
        "<button>Save meal</button></form><h3>Meal planner</h3><label>Budget<select id=budget><option>Low cost</option><option>Flexible</option></select></label><label>Preference<select id=pref><option>Mixed</option><option>Plant based</option></select></label><label>Focus<select id=focus><option>Balanced</option><option>More protein</option></select></label><div id=menuweek></div>";
      for (const [id, n] of [
        ["plus", 250],
        ["minus", -250],
      ])
        el("#" + id).onclick = () => {
          water[date] = Math.max(0, ml + n);
          persist();
          open(1);
        };
      const draw = () => {
        const low = el("#budget").selectedIndex === 0,
          plant = el("#pref").selectedIndex,
          protein = el("#focus").selectedIndex;
        const options = plant
          ? low
            ? ["lentils", "beans", "chickpeas"]
            : ["tofu", "tempeh", "edamame"]
          : low
            ? ["eggs", "lentils", "chicken"]
            : ["salmon", "chicken", "turkey"];
        el("#menuweek").innerHTML = Array.from(
          { length: 7 },
          (_, i) =>
            "<article>" +
            C.day(date, i).slice(5) +
            " · " +
            options[i % 3] +
            " with " +
            ["rice", "potatoes", "wholegrain bread", "bulgur"][i % 4] +
            " and " +
            ["carrots", "tomatoes", "spinach"][i % 3] +
            (protein ? " + " + (plant ? "beans" : "Greek yogurt") : "") +
            "</article>",
        ).join("");
      };
      body.querySelectorAll("select").forEach((s) => (s.onchange = draw));
      draw();
      dispose = mountFuel({ body, el, data, persist, date, note, valid });
      const img = el("#preview");
      el("#photo").onchange = async () => {
        img.removeAttribute("src");
        try {
          img.src = await photo(el("#photo"), 1100);
        } catch (e) {
          note(e.message);
        }
      };
      async function scan(mode) {
        try {
          if (mode === "scan") {
            if (!img.src) throw Error("Choose a clear barcode photo first.");
            await import("/vendor/barcode.js");
            await img.decode();
            const result =
              await new ZXing.BrowserMultiFormatReader().decodeFromImageElement(
                img,
              );
            if (!valid()) return;
            el("#code").value = result.getText();
            return note("Check the code, then tap Look up code.");
          }
          const code = el("#code").value.trim();
          if (mode === "ai" && !img.src)
            throw Error("Choose a meal photo first.");
          if (
            mode === "ai" &&
            !confirm(
              "Send this resized meal photo to OpenAI through Supabase for an estimate? Avoid faces or personal information.",
            )
          )
            return;
          if (mode === "lookup" && !/^(\d{8}|\d{12,14})$/.test(code))
            throw Error("Check the barcode digits.");
          note("Checking food…");
          const res = await authClient.functions.invoke("food-estimate", {
            body: mode === "ai" ? { image: img.src, consent: true } : { code },
          });
          if (!valid()) return;
          if (res.error || !res.data?.name)
            throw Error("No estimate available. Enter the meal manually.");
          const f = el("form");
          for (const k of ["name", ...Object.keys(metrics)])
            f.elements[k].value = res.data[k] ?? "";
          note(
            mode === "ai"
              ? "Estimated for the pictured serving. Review before saving."
              : "Values per 100 g. Adjust for your serving.",
          );
          f.scrollIntoView({ block: "center" });
        } catch (e) {
          note(
            mode === "scan"
              ? "Could not read the barcode. Type it below."
              : e.message,
          );
        }
      }
      for (const mode of ["ai", "scan", "lookup"])
        el("#" + mode).onclick = async (e) => {
          const b = e.currentTarget;
          b.disabled = true;
          try {
            await scan(mode);
          } finally {
            b.disabled = false;
          }
        };
      form(async (v) => {
        await onlineForm("meal", v, el("form"));
        if (valid()) close();
      });
    }
  }
  async function photo(input, size) {
    const file = input.files[0];
    if (!file || file.size > 15000000)
      throw Error("Choose a photo under 15 MB.");
    const bitmap = await createImageBitmap(file),
      c = document.createElement("canvas"),
      s = Math.min(1, size / Math.max(bitmap.width, bitmap.height));
    c.width = bitmap.width * s;
    c.height = bitmap.height * s;
    c.getContext("2d").drawImage(bitmap, 0, 0, c.width, c.height);
    bitmap.close();
    return c.toDataURL("image/jpeg", 0.78);
  }
})();
