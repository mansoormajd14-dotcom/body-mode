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
    for (const i of page === 5 ? [1, 2] : page === 3 ? [2, 6, 4] : [0, 1, 2]) {
      let button = document.createElement("button");
      button.textContent = labels[i];
      button.onclick = () => open(i);
      host.append(button);
    }
    main.prepend(host);
  }
  window.pulseHub = hub;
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
        if (valid()) el("[role=status]").textContent = s;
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
    pop.showModal();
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
    if ([0, 2, 3, 6].includes(tab)) {
      body.textContent = "Loading your training log…";
      try {
        let all = [];
        for (let offset = 0; offset < 10000; offset += 500) {
          const part = ok(
            await authClient
              .from("workout_sets")
              .select("exercise_name,reps,weight_kg,completed_at,id")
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
        if (tab !== 0) {
          body.textContent = "Training log unavailable.";
          return;
        }
      }
    }
    const week = C.report(rows, date);
    if (tab === 0) {
      body.innerHTML =
        "<form><label>Minutes<select name=time><option>12</option><option>20</option><option>30</option></select></label><label>Equipment<select name=gear><option value=home>Bodyweight</option><option value=dumbbells>Dumbbells</option><option value=gym>Gym</option></select></label><label>Focus<select name=focus><option value=all>Full body</option><option value=upper>Upper body</option><option value=lower>Lower body</option></select></label><button>Build session</button></form><div id=session></div>";
      form((v) => {
        const session_id = crypto.randomUUID(),
          logged = {};
        const moves = C.workout(+v.time, v.gear, v.focus);
        el("#session").innerHTML =
          "<p>Allow 2 min to warm up. Spend up to " +
          Math.floor((v.time - 2) / moves.length) +
          " min per movement including rest. Stop if painful.</p>" +
          moves
            .map((i) => {
              let name = BMDemo.names[i];
              return (
                "<article><b>" +
                esc(name) +
                '</b><video muted playsinline controls preload=none src="/demos/' +
                String(i).padStart(2, "0") +
                '.mp4"></video><p>' +
                esc(C.suggestion(rows.find((r) => r.exercise_name === name))) +
                '</p><button data-log="' +
                i +
                '">Log set</button></article>'
              );
            })
            .join("");
        el("#session").onclick = (e) => {
          if (!e.target.hasAttribute("data-log")) return;
          const i = +e.target.dataset.log,
            article = e.target.closest("article");
          if (article.querySelector("form")) return;
          const f = document.createElement("form");
          f.innerHTML =
            num("reps", "Reps", 999, 1) +
            num("kg", "Weight in kg (0 for bodyweight)", 1000) +
            "<button>Save set</button>";
          f.elements.reps.step = 1;
          f.elements.kg.value = 0;
          article.append(f);
          f.onsubmit = async (event) => {
            event.preventDefault();
            event.submitter.disabled = true;
            const reps = +f.elements.reps.value,
              kg = +f.elements.kg.value,
              name = BMDemo.names[i];
            try {
              ok(
                await authClient
                  .from("workout_sets")
                  .insert({
                    user_id: owner,
                    session_id,
                    exercise_key: "smart:" + i + ":" + name,
                    exercise_name: name,
                    set_number: (logged[i] || 0) + 1,
                    weight_kg: kg,
                    reps,
                  }),
              );
              if (!valid()) return;
              logged[i] = (logged[i] || 0) + 1;
              let prior = rows.filter(
                (r) =>
                  r.exercise_name === name && !!Number(r.weight_kg) === !!kg,
              );
              const pr =
                prior.length &&
                prior.every((r) =>
                  kg ? +r.weight_kg < kg : !+r.weight_kg && +r.reps < reps,
                );
              rows.unshift({ date, exercise_name: name, weight_kg: kg, reps });
              f.replaceWith(
                document.createTextNode(
                  pr ? " ★ Personal best!" : " Set saved.",
                ),
              );
            } catch {
              note("Could not save this set. Try again.");
              event.submitter.disabled = false;
            }
          };
        };
      });
      el("form").requestSubmit(el("form button"));
    }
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
          " cm ";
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
        "<p>Choose two photos from your library. They stay on this device and are cleared from this view when you close it.</p><div class=pulse-compare>" +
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
    if (tab === 6) {
      body.innerHTML =
        "<p>Sets by primary muscle group over the last seven days. Drag to rotate.</p><div id=muscles></div>" +
        Object.entries(week.byMuscle)
          .map(([k, v]) => "<article>" + esc(k) + " · " + v + " sets</article>")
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
