(() => {
  const families = [
    [0, 1, 2, 3, 4, 5, 6, 7, 48, 54, 55, 58, 59, 73, 74],
    [8, 9, 10, 11, 12, 13, 14, 15, 60, 61, 76],
    [16, 17, 18, 19, 26, 27, 28, 51, 68],
    [20, 21, 22, 50, 69, 70],
    [23, 24, 25, 71],
    [29, 30, 31, 72],
    [32, 33, 34, 35, 36, 37, 38, 62, 63],
    [39, 40, 41, 56, 57, 75],
    [42, 43, 44, 45, 64, 65, 78],
    [46, 47, 66, 67, 77],
    [49, 52, 53],
  ];
  const bare = [
    3, 7, 19, 28, 30, 35, 48, 49, 51, 52, 53, 58, 59, 60, 61, 62, 63, 64, 65,
    66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 78,
  ];
  const gear = {
    home: [...bare, 29],
    travel: [19, 51, 61, 63, 64, 67, 68, 70, 72, 73],
    dumbbells: [1, 4, 14, 18, 21, 33, 36, 39, 41, 42, 43, 47, ...bare],
    gym: families.flat(),
  };
  function plates(target, bar) {
    if (
      !Number.isFinite(target + bar) ||
      bar <= 0 ||
      target < bar ||
      target > 1500
    )
      return "Check the total and bar weight.";
    let remain = (target - bar) / 2;
    const result = [];
    for (const value of [25, 20, 15, 10, 5, 2.5, 1.25]) {
      const n = Math.floor(remain / value);
      if (n) result.push(n + " × " + value);
      remain -= n * value;
    }
    return remain
      ? "Cannot match exactly with these plates."
      : result.length
        ? result.join(" + ") + " kg per side"
        : "Bar only";
  }
  function max(kg, reps) {
    return kg > 0 &&
      kg <= 1000 &&
      Number.isInteger(reps) &&
      reps >= 1 &&
      reps <= 10
      ? Math.round(((kg * 36) / (37 - reps)) * 10) / 10
      : null;
  }
  // IDs follow BMDemo.names. Match the complete primary target set, never EMG or load.
  const targets = new Map();
  function target(ids, primary, support) {
    for (const id of ids) targets.set(id, {primary, support});
  }
  target([0,1,2,3,7,55,58,59,73,74], "Chest", "Front delts · Triceps");
  target([54], "Chest", "Front delts");
  target([4,5,6], "Upper chest", "Front delts · Triceps");
  target([8,9,10,11], "Lats", "Biceps · Upper back");
  target([60,76], "Lats", "Upper back · Rear delts");
  target([12,13,14,15,61], "Mid-back · Lats", "Biceps · Rear delts");
  target([16,17,18,19,51,68], "Quads · Glutes", "Adductors · Core");
  target([20,21,22,70], "Hamstrings · Glutes", "Spinal erectors");
  target([23,24,25,71], "Hamstrings", "Calves");
  target([26,27], "Quads", "");
  target([28], "Quads", "Glutes");
  target([29,30], "Calves", "Soleus");
  target([31,72], "Calves", "Soleus emphasis");
  target([32,33,34,35,62], "Front delts", "Triceps · Side delts");
  target([36,37,38], "Side delts", "Upper traps");
  target([39,40,41,56,57,75], "Rear delts", "Mid-back · Rotator cuff");
  target([42,44,45,64], "Biceps", "Brachialis · Forearms");
  target([43,65,78], "Brachialis · Brachioradialis", "Biceps");
  target([46,47,66,67], "Triceps", "");
  target([48,77], "Triceps", "Chest · Front delts");
  target([49,52], "Core", "Hip flexors");
  target([53], "Core", "Glutes · Spinal erectors");
  target([50,69], "Glutes", "Hamstrings");
  target([63], "Serratus anterior", "Lower traps");
  function alternatives(id, mode, used = []) {
    const profile = targets.get(id);
    if (!profile) return [];
    return (gear[mode] || []).filter(i => i !== id && !used.includes(i) &&
      targets.get(i)?.primary === profile.primary &&
      ![28,49].includes(i) && ![28,49].includes(id) &&
      ![[3,58],[35,62],[29,30]].some(pair => pair.includes(i) && (pair.includes(id) || pair.some(n => used.includes(n)) || (i === pair[0] && gear[mode].includes(pair[1])))));
  }
  function focus(id) {
    const t = targets.get(id);
    return t ? '<div class="bm-focus"><small>PRIMARY</small><strong>'+t.primary+'</strong>'+
      (t.support ? '<span>Also works · '+t.support+'</span>' : '')+'</div>' : '';
  }
  const matchNote = "100% primary muscle match · Actual activation varies.";
  globalThis.GymTools = { plates, max, alternatives, gear, targets, focus, matchNote };
  function ghost(rows, name, date) {
    const before = Journey.span(rows, date, 30, 30).filter(
      (r) => r.exercise_name === name,
    );
    if (!before.length) return "";
    const load = before.some((r) => +r.weight_kg > 0);
    return (
      "<br>Ghost · Previous 30 days best: " +
      Math.max(...before.map((r) => Number(load ? r.weight_kg : r.reps))) +
      (load ? " kg" : " reps")
    );
  }
  globalThis.mountGym = ({
    body,
    el,
    data,
    date,
    rows,
    persist,
    valid,
    note,
  }) => {
    const C = PulseCore,
      names = BMDemo.names,
      settings = (data.gym ??= {
        templates: [],
        calendar: {},
        notes: {},
        pump: {},
        equipment: "home",
      });
    let moves = [],
      log = [],
      session,
      started,
      rest = 0,
      counts = {},
      busy = false,
      active = 0,
      stop3d,
      renderId = 0;
    const options = (ids) =>
      ids
        .map((i) => '<option value="' + i + '">' + esc(names[i]) + "</option>")
        .join("");
    body.innerHTML =
      '<div class="gym-head"><div><small>SESSION</small><strong id=elapsed>00:00</strong></div><div><small>SETS</small><strong id=sets>0</strong></div><div><small>KG LIFTED</small><strong id=volume>0</strong></div><button id=lock>Lock in</button></div><div id=soundtrack></div><div class=gym-config><form id=builder><label>Time<select name=time>' +
      [5, 10, 12, 15, 20, 30, 45, 60]
        .map(
          (n) =>
            "<option " +
            (n === 12 ? "selected" : "") +
            ' value="' +
            n +
            '">' +
            n +
            " min</option>",
        )
        .join("") +
      '</select></label><label>Available equipment<select name=gear><option value=home>Bodyweight</option><option value=travel>Travel · standing only</option><option value=dumbbells>Dumbbells + bench</option><option value=gym>Full gym</option></select></label><label>Focus<select name=focus><option value=all>Full body</option><option value=upper>Upper body</option><option value=lower>Lower body</option></select></label><button>Build session</button></form><details><summary>Build your own · Templates & calendar</summary><select aria-label="Exercise" id=addmove></select><button id=add>Add exercise</button><input id=title maxlength=45 aria-label="Session name" placeholder="Session name"><button id=keep>Save template</button><input aria-label="Training date" id=when type=date><button id=schedule>Schedule current routine</button><div id=templates></div><div id=calendar></div><small>Plans and exercise notes are saved on this device for your account.</small></details><details><summary>Plate calculator & estimated 1RM</summary><label>Total kg<input type=number id=target value=80></label><label>Bar kg<input type=number id=bar value=20></label><p>Available pairs · 25 / 20 / 15 / 10 / 5 / 2.5 / 1.25 kg</p><output id=plates></output><label>Set weight kg<input type=number id=load value=50></label><label>Reps (1–10)<input type=number id=reps value=5></label><output id=max></output></details></div><div class=gym-actions><label>Method<select id=method><option>Standard</option><option>Superset pairs</option><option>Drop set</option></select></label><label>Rest<select id=delay>' +
      [0, 30, 60, 90, 120]
        .map(
          (v) =>
            "<option " +
            (v === 60 ? "selected" : "") +
            ' value="' +
            v +
            '">' +
            v +
            " s</option>",
        )
        .join("") +
      "</select></label><button id=rest>Start rest</button></div><div id=warm></div><div id=session></div><button id=finish>Finish session</button><div id=recap></div>";
    const form = el("#builder"),
      mode = form.elements.gear,
      clock = (n) =>
        Math.floor(n / 60)
          .toString()
          .padStart(2, "0") +
        ":" +
        String(n % 60).padStart(2, "0");
    const tick = () => {
      if (!valid()) return;
      el("#elapsed").textContent = clock(
        started ? Math.floor((Date.now() - started) / 1000) : 0,
      );
      el("#sets").textContent = log.length;
      el("#volume").textContent = Math.round(
        log.reduce((s, r) => s + r.weight_kg * r.reps, 0),
      );
      el("#rest").textContent =
        rest > Date.now()
          ? "Skip · " + clock(Math.ceil((rest - Date.now()) / 1000))
          : "Start rest";
    };
    const extraRest=document.createElement("button");
    extraRest.textContent="+15 s";
    extraRest.setAttribute("aria-label","Add 15 seconds of rest");
    extraRest.onclick=()=>{rest=Math.max(rest,Date.now())+15000;tick();checkpoint()};
    el("#rest").after(extraRest);
    const tracker=document.createElement("article");
    tracker.className="set-progress";
    tracker.innerHTML='<strong></strong><progress aria-label="Planned sets completed"></progress><button>Next unfinished move →</button>';
    el("#session").before(tracker);
    const target=()=>Math.max(1,Math.min(10,Math.floor(+el("#setGoal").value||1)));
    function progress(){
      const goal=target(),total=goal*moves.length;
      const done=moves.reduce((n,id)=>n+Math.min(goal,counts[id]||0),0);
      tracker.querySelector("strong").textContent=done+" / "+total+" planned sets";
      const bar=tracker.querySelector("progress");
      bar.max=total||1;bar.value=done;
      tracker.querySelector("button").disabled=done===total;
    }
    tracker.querySelector("button").onclick=()=>{
      for(let step=1;step<=moves.length;step++){
        const i=(active+step)%moves.length;
        if((counts[moves[i]]||0)<target()){show(i);break;}
      }
    };
    function checkpoint(){
      if(!valid()||!log.length)return;
      settings.resume={session,date,started,rest,active,ids:moves.slice(),gear:mode.value,
        method:el("#method").selectedIndex,goal:target(),delay:el("#delay").value,
        time:form.elements.time.value,mode:el("#energy").value,original:original?.slice()};
      persist();
    }
    const timer = setInterval(tick, 1000);
    el("#rest").onclick = () => {
      rest = rest > Date.now() ? 0 : Date.now() + 1000 * +el("#delay").value;
      tick();checkpoint();
    };
    const calc = () => {
      el("#plates").textContent = plates(
        el("#target").valueAsNumber,
        el("#bar").valueAsNumber,
      );
      const v = max(el("#load").valueAsNumber, el("#reps").valueAsNumber);
      el("#max").textContent = v
        ? "Estimated 1RM · " + v + " kg"
        : "Enter a positive load and 1–10 reps.";
    };
    for (const id of ["target", "bar", "load", "reps"])
      el("#" + id).oninput = calc;
    calc();
    const lock = () => body.closest("dialog").classList.toggle("gym-lock");
    el("#lock").onclick = () => {
      el("#lock").textContent = lock() ? "Exit" : "Lock in";
      show(active);
    };
    function show(i) {
      active = i;checkpoint();
      const cards = [...el("#session").children];
      cards.forEach((a, j) => {
        a.classList.toggle("current", i === j);
        if (i !== j) a.querySelector("video")?.pause();
      });
      cards[i]?.scrollIntoView({ block: "nearest" });
    }
    function saved() {
      for (const key of ["templates", "calendar"]) {
        const area = el("#" + key);
        area.replaceChildren();
        for (const [k, t] of Object.entries(settings[key]).sort()) {
          const b = document.createElement("button");
          b.textContent =
            (key === "calendar" ? k + " · " : "") +
            t.title +
            " (" +
            t.ids.length +
            ")";
          b.onclick = () => {
            if (start(t.ids, t.gear)) {
              el("#title").value = t.title;
            }
          };
          const del = document.createElement("button");
          del.textContent = "Remove";
          del.onclick = () => {
            if (key === "templates") settings.templates.splice(+k, 1);
            else delete settings.calendar[k];
            persist();
            saved();
          };
          const line = document.createElement("div");
          line.append(b, del);
          area.append(line);
        }
      }
    }
    function snapshot() {
      return {
        title: el("#title").value.trim() || "My workout",
        ids: moves.slice(),
        gear: mode.value,
      };
    }
    el("#keep").onclick = () => {
      settings.templates.push(snapshot());
      persist();
      saved();
    };
    el("#when").value = date;
    el("#schedule").onclick = () => {
      let day = el("#when").value;
      if (!day) return;
      if (settings.calendar[day] && !confirm("Replace this day’s routine?"))
        return;
      settings.calendar[day] = snapshot();
      persist();
      saved();
    };
    el("#add").onclick = () => {
      if (!busy && !moves.includes(+el("#addmove").value)) {
        moves.push(+el("#addmove").value);
        render();
      }
    };
    const controls = document.createElement("div");
    controls.className = "session-tools";
    el("#warm").before(controls);
    const presets = {
      Normal:[null,60,"Follow your usual plan"],
      Beast:[null,90,"Focus on technique · no need to increase load"],
      Recovery:[2,120,"Easy effort · stop well before fatigue"],
      Quick:[3,30,"Short session · extend rest as needed"],
      Comeback:[2,90,"One easy set per move to start"],
      Silent:[null,60,"No sounds or vibration"]
    };
    controls.innerHTML = '<label>Today’s mode<select id=energy>'+Object.keys(presets).map(n=>'<option>'+n+'</option>').join("")+'</select></label><p id=intent></p><label>Target sets per move<input type=number id=setGoal min=1 max=10 value=3></label><details><summary>Gym profiles & session rescue</summary><input id=profileName aria-label="Gym name" maxlength=35 placeholder="Gym name"><button id=storeGym>Save current equipment & moves</button><div id=profiles></div><label>Minutes left<input type=number id=remaining min=1 max=120 value=10></label><button id=rescue>Shorten remaining workout</button><button id=restore hidden>Restore full list</button><p id=rescueNote></p></details>';
    el("#setGoal").onchange=()=>{el("#setGoal").value=target();progress();checkpoint()};
    el("#delay").onchange=checkpoint;
    const profiles=settings.profiles??=[];
    function drawProfiles(){
      el("#profiles").replaceChildren();
      profiles.forEach((item,i)=>{
        const button=document.createElement("button"), remove=document.createElement("button");
        button.textContent=item.title+" · "+item.gear;
        button.onclick=()=>start(item.ids,item.gear);
        remove.textContent="Remove";remove.onclick=()=>{profiles.splice(i,1);persist();drawProfiles()};
        el("#profiles").append(button,remove);
      });
    }
    drawProfiles();
    el("#storeGym").onclick=()=>{
      const title=el("#profileName").value.trim();
      if(!title||!moves.length)return note("Name your gym and add a move first.");
      profiles.push({title,gear:mode.value,ids:moves.slice()});persist();drawProfiles();
    };
    let original;
    function shorten(limit){
      if(busy||el("#session form"))return note("Finish editing the set first.");
      original??=moves.slice();
      const pending=original.filter(i=>!counts[i]);
      moves=original.filter(i=>counts[i]||pending.slice(0,limit).includes(i));
      active=Math.max(0,moves.findIndex(i=>!counts[i]));
      el("#restore").hidden=false;
      el("#rescueNote").textContent=(original.length-moves.length)+" moves set aside · saved sets kept.";
      render();
    }
    el("#rescue").onclick=()=>{
      const field=el("#remaining");
      if(field.value&&field.checkValidity())shorten(Math.max(1,Math.floor(+field.value/4)));
      else note("Choose 1–120 minutes.");
    };
    el("#restore").onclick=()=>{
      if(!original||busy||el("#session form"))return;
      moves=[...new Set([...moves,...original])];original=null;el("#restore").hidden=true;el("#rescueNote").textContent="";render();
    };
    function energy(){
      const key=el("#energy").value,[limit,delay,hint]=presets[key];
      body.dataset.energy=key;
      const music=el("#soundtrack details");
      if(music)music.open=key!=="Normal"&&key!=="Silent";
      el("#soundtrack").hidden=musicLog.hidden=key==="Silent";
      if(key!=="Normal"||body.dataset.lastMode!=="Normal")el("#delay").value=delay;body.dataset.lastMode=key;el("#intent").textContent=hint;
      el("#setGoal").value=key==="Comeback"?1:key==="Recovery"||key==="Quick"?2:3;
      if(limit)shorten(limit);
      else if(original)el("#restore").click();
      progress();checkpoint();
    }
    if(data.todayMode?.date===date && Object.hasOwn(presets,data.todayMode.mode))
      el("#energy").value=data.todayMode.mode;
    el("#energy").onchange=()=>{
      if(busy||el("#session form")){
        el("#energy").value=body.dataset.energy;
        return note("Finish editing your set first.");
      }
      data.todayMode={date,mode:el("#energy").value};persist();energy();
    };
    function build() {
      let ids = C.workout(
        30,
        mode.value === "travel" ? "home" : mode.value,
        form.elements.focus.value,
      );
      if (mode.value === "travel")
        ids = {
          all: [19, 73, 61, 51, 63, 70],
          lower: [19, 51, 70],
          upper: [73, 61, 63],
        }[form.elements.focus.value];
      if (
        !start(
          ids.slice(
            0,
            data.easyUntil >= date
              ? Math.min(
                  2,
                  Math.max(1, Math.floor(+form.elements.time.value / 4)),
                )
              : Math.max(1, Math.floor(+form.elements.time.value / 4)),
          ),
          mode.value,
        )
      )
        mode.value = settings.equipment;
    }
    function start(ids, g) {
      if (
        busy ||
        !ids.length ||
        (log.length &&
          !confirm("Start a new session? Saved sets stay in your history."))
      )
        return false;
      if(log.length && settings.resume?.session===session)delete settings.resume;
      mode.value = g;
      settings.equipment = g;
      persist();
      el("#addmove").innerHTML = options(gear[g]);
      moves = ids.slice();original=null;el("#restore").hidden=true;el("#rescueNote").textContent="";
      counts = {};
      log = [];
      active = 0;
      rest = 0;
      started = null;
      session = crypto.randomUUID();
      tick();
      render();energy();
      return true;
    }
    mode.value = settings.equipment;
    mode.onchange = build;
    form.onsubmit = (e) => {
      e.preventDefault();
      build();
    };
    el("#method").onchange = () => {
      if (!busy) render();
    };
    function render() {
      progress();checkpoint();
      stop3d?.();
      stop3d = null;
      renderId++;
      const lower = moves.some((i) =>
          families.slice(2, 6).some((f) => f.includes(i)),
        ),
        upper = moves.some(
          (i) => !families.slice(2, 6).some((f) => f.includes(i)),
        );
      el("#warm").textContent =
        "Warm up · Easy march" +
        (upper ? " · Shoulder circles" : "") +
        (lower ? " · Gentle hip hinges" : "") +
        ". Allow about " +
        Math.max(1, Math.floor((form.elements.time.value - 2) / moves.length)) +
        " min per exercise with breaks. Stop if painful.";
      const area = el("#session");
      area.replaceChildren();
      moves.forEach((id, j) => {
        const card = document.createElement("article"),
          name = names[id],
          swap = alternatives(id, mode.value, moves),
          last = rows.find((r) => r.exercise_name === name);
        card.className = "gym-card";
        card.classList.toggle("current", j === active);
        card.innerHTML =
          "<small>" +
          (el("#method").selectedIndex === 1
            ? "PAIR " + (1 + Math.floor(j / 2)) + " · "
            : "") +
          (j + 1) +
          " / " +
          moves.length +
          "</small><h3>" +
          esc(name) +
          '</h3>'+focus(id)+'<video muted playsinline controls preload=none src="/demos/' +
          String(id).padStart(2, "0") +
          '.mp4"></video><div class=demo3></div><p>' +
          esc(C.suggestion(last)) +
          ghost(rows, name, date) +
          '</p><div class=summary></div><button data-log="' +
          id +
          '">Log set</button><button class=next>Next move →</button><details><summary>Swap · Notes · Pump</summary><select aria-label="Swap exercise">' +
          (options(swap) || "<option>No exact match in this setup</option>") +
          '</select><button class=swap>Swap</button><button class=remove>Remove</button><button class=up>Move up</button><label>Exercise notes<input maxlength=300></label><label>Pump · 1 to 5<select class=pump><option value="">Unrated</option>' +
          [1, 2, 3, 4, 5].map((v) => "<option>" + v + "</option>").join("") +
          "</select></label></details>";
        area.append(card);
        const q = (s) => card.querySelector(s);
        if ([19, 42, 43].includes(id)) {
          const view = document.createElement("button");
          view.textContent = "3D movement";
          q(".demo3").before(view);
          view.onclick = async () => {
            const rev = ++renderId,
              wasOpen = view.dataset.open;
            stop3d?.();
            stop3d = null;
            if (wasOpen) return;
            try {
              const mod = await import("/motion.js");
              if (valid() && rev === renderId) {
                const cleanup = mod.demo(
                  q(".demo3"),
                  id === 19 ? "squat" : "curl",
                );
                view.dataset.open = "1";
                view.textContent = "Close 3D";
                stop3d = () => {
                  cleanup();
                  delete view.dataset.open;
                  view.textContent = "3D movement";
                };
              }
            } catch {
              note("3D requires WebGL. Use the video above.");
            }
          };
        }
        q(".summary").textContent = counts[id]
          ? "Saved sets · " + counts[id]
          : "";
        const wait=document.createElement("button");
        wait.textContent="Machine busy · Move to end";
        wait.disabled=j===moves.length-1;
        wait.onclick=()=>{
          if(busy||el("#session form"))return note("Finish editing the set first.");
          moves.push(...moves.splice(j,1));active=j;render();show(j);
        };
        q(".next").after(wait);
        q(".next").onclick = () => show((j + 1) % moves.length);
        if (swap.length) {
          const picker = q("select"), preview = document.createElement("div");
          const filter=document.createElement("select");
          filter.setAttribute("aria-label","Movement preference");
          filter.innerHTML="<option>All matches</option><option>Supported or machine</option><option>Bodyweight</option><option>Lower skill demand</option>";
          filter.onchange=()=>{
            const ids=swap.filter(i=>!filter.selectedIndex||(filter.selectedIndex===1?[2,6,8,9,12,13,17,23,24,26,27,31,34,40,55].includes(i):filter.selectedIndex===2?gear.home.includes(i):[2,6,7,8,9,12,13,17,19,23,24,26,29,30,31,34,40,55,69,73].includes(i)));
            picker.innerHTML=options(ids)||"<option>No match</option>";q(".swap").disabled=!ids.length;
            if(ids.length)picker.onchange();else preview.replaceChildren();
          };
          picker.before(filter);picker.after(preview);
          picker.onchange = () => {
            const next = Number(picker.value);
            preview.innerHTML = "<p>"+matchNote+"</p>" + focus(next) + BMDemo.html(names[next]);
          };
          picker.onchange();
        }
        q(".swap").disabled = !swap.length;
        q(".swap").onclick = () => {
          if (!busy) {
            const next=+q('[aria-label="Swap exercise"]').value;
            if(!swap.includes(next))return;
            if(original)original=original.map(i=>i===id?next:i);
            moves[j] = next;
            render();
          }
        };
        q(".remove").disabled = moves.length === 1;
        q(".remove").onclick = () => {
          if (!busy) {
            if(original)original=original.filter(i=>i!==id);
            moves.splice(j, 1);
            active = Math.min(active, moves.length - 1);
            render();
          }
        };
        q(".up").disabled = !j;
        q(".up").onclick = () => {
          if (!busy) {
            [moves[j - 1], moves[j]] = [moves[j], moves[j - 1]];
            active = j - 1;
            render();
          }
        };
        q("input").value = settings.notes[id] || "";
        q("input").onchange = (e) => {
          settings.notes[id] = e.target.value;
          persist();
        };
        q(".pump").value = settings.pump[date + ":" + id] || "";
        q(".pump").onchange = (e) => {
          settings.pump[date + ":" + id] = e.target.value;
          persist();
        };
        q("[data-log]").onclick = () => {
          if (q("form") || busy) return;
          show(j);
          started ??= Date.now();
          if(body.dataset.energy!=="Silent")sound?.ready();
          if((counts[id]||0)+1===+el("#setGoal").value){
            q(".summary").textContent="Final planned set · Stay controlled";
            if(body.dataset.energy!=="Silent")sound?.hit(false);
          }
          const f = document.createElement("form");
          f.innerHTML =
            "<label>Reps<input type=number name=reps min=1 max=999 required></label><label>Weight in kg<input type=number name=kg min=0 max=1000 step=any required></label><button>Save set</button>";
          const previous=rows.find(row=>row.exercise_name===name);
          f.elements.kg.value = previous?.weight_kg || 0;
          if(previous){
            const repeat=document.createElement("button");
            repeat.type="button";repeat.textContent="Copy last · "+previous.reps+" × "+previous.weight_kg+" kg";
            repeat.onclick=()=>{f.elements.reps.value=previous.reps;f.elements.kg.value=previous.weight_kg};
            f.append(repeat);
          }
          const cancel=document.createElement("button");
          cancel.type="button";cancel.textContent="Cancel";cancel.onclick=()=>{if(!busy)f.remove()};
          f.append(cancel);
          card.append(f);
          f.onsubmit = async (e) => {
            e.preventDefault();
            if (busy || !valid() || !f.isConnected) return;
            busy = true;
            e.submitter.disabled = true;
            const reps = +f.elements.reps.value,
              kg = +f.elements.kg.value,
              r = { exercise_name: name, weight_kg: kg, reps, date: today() };
            try {
              ok(
                await authClient.from("workout_sets").insert({
                  user_id: member.id,
                  session_id: session,
                  exercise_key: "smart:" + id + ":" + name,
                  exercise_name: name,
                  set_number: (counts[id] || 0) + 1,
                  weight_kg: kg,
                  reps,
                }),
              );
              if (!valid()) return;
              const same = rows.filter(
                  (t) => t.exercise_name === name && !!+t.weight_kg === !!kg,
                ),
                pr =
                  same.length &&
                  same.every((t) => (kg ? +t.weight_kg < kg : +t.reps < reps));
              rows.unshift(r);
              if(body.dataset.energy!=="Silent")sound?.hit(pr);
              if(pr){card.classList.add("bm-best");note("★ New personal record · "+name);}
              else if(j===moves.length-1)note("Last exercise · finish with control.");
              log.push(r);
              counts[id] = (counts[id] || 0) + 1;
              progress();checkpoint();
              q(".summary").textContent =
                (pr ? "★ Personal best! · " : "") +
                "Set " +
                counts[id] +
                " · " +
                kg +
                " kg × " +
                reps;
              f.remove();
              const method = el("#method").selectedIndex,
                other = j % 2 ? j - 1 : j + 1;
              rest =
                method === 2 ||
                (method === 1 && j % 2 === 0 && other < moves.length)
                  ? 0
                  : Date.now() + 1000 * +el("#delay").value;
              tick();checkpoint();
              busy = false;
              if (method === 1 && other < moves.length) show(other);
              if (method === 2 && kg > 0) {
                q("[data-log]").click();
                q("form").elements.kg.value = Math.round(kg * 0.8 * 10) / 10;
              }
            } catch {
              note("Could not save this set. Try again.");
              e.submitter.disabled = false;
            } finally {
              busy = false;
            }
          };
        };
      });
    }
    el("#finish").onclick = () => {
      if (busy || !log.length) return note("Log at least one set first.");
      tick();
      el("#recap").classList.remove("celebrate");
      void el("#recap").offsetWidth;
      el("#recap").classList.add("celebrate");
      el("#recap").textContent =
        "SESSION COMPLETE · " +
        el("#elapsed").textContent +
        " · " +
        log.length +
        " sets · " +
        el("#volume").textContent +
        " kg lifted";
      delete settings.resume;
      log = [];
      start(moves, mode.value);
      el("#recap").scrollIntoView({ block: "nearest" });
    };
    const sound = globalThis.BMFeedback?.(data);
    const stopMusic = window.mountSoundtrack?.(el("#soundtrack"));
    const musicLog=document.createElement("details");
    musicLog.innerHTML='<summary>Workout music · My top songs</summary><p>Log a song manually for this workout. Counts reflect your entries on this device only.</p><input maxlength=90 aria-label="Song and artist" placeholder="Song and artist"><button>Count one play</button><ol></ol><button>Clear music log</button>';
    el("#soundtrack").after(musicLog);
    const songs=settings.songs??=[];
    function ranking(){
      const list=musicLog.querySelector("ol");list.replaceChildren();
      for(const entry of songs.slice().sort((a,b)=>b.plays-a.plays).slice(0,10)){
        const li=document.createElement("li");li.textContent=entry.title+" × "+entry.plays;list.append(li);
      }
    }
    musicLog.querySelector("button").onclick=()=>{
      const input=musicLog.querySelector("input"),title=input.value.trim();if(!title)return;
      const item=songs.find(v=>v.title.toLowerCase()===title.toLowerCase());
      if(item)item.plays++;else songs.push({title,plays:1});
      input.value="";persist();ranking();
    };
    musicLog.lastChild.onclick=()=>{if(confirm("Clear your local song counts?")){songs.length=0;persist();ranking()}};
    ranking();
    saved();
    const resume=settings.resume;
    const history=resume?.date===date && resume.session ? rows.filter(r=>r.session_id===resume.session) : [];
    if(history.length && data.quick){
      if(confirm("Start a quick session instead of resuming? Your logged sets stay in history.")){
        delete settings.resume;
      }else delete data.quick;
    }
    if(history.length && gear[resume.gear] && resume.ids?.length &&
       resume.ids.every(id=>gear[resume.gear].includes(id)) && !data.quick){
      form.elements.time.value=resume.time;
      el("#method").selectedIndex=resume.method;
      el("#energy").value="Normal";
      start(resume.ids,resume.gear);
      session=resume.session;started=resume.started;rest=resume.rest;
      active=Math.min(resume.active,moves.length-1);
      log=history.slice().reverse();
      for(const row of log){
        const id=names.indexOf(row.exercise_name);
        counts[id]=Math.max(counts[id]||0,+row.set_number||1);
      }
      original=resume.original;
      el("#restore").hidden=!original;
      el("#energy").value=resume.mode;
      body.dataset.energy=resume.mode;
      musicLog.hidden=el("#soundtrack").hidden=resume.mode==="Silent";
      el("#setGoal").value=resume.goal;el("#delay").value=resume.delay;
      el("#intent").textContent="Resumed today’s workout · "+log.length+" saved sets";
      tick();render();
    } else if (data.quick) {
      form.elements.time.value = String(data.quick);
      delete data.quick;
      mode.value = "home";
      build();
    } else {
      const plan = settings.calendar[date];
      if (plan) start(plan.ids, plan.gear);
      else build();
    }
    return () => {
      clearInterval(timer);
      stopMusic?.();
      sound?.close();
      renderId++;
      stop3d?.();
    };
  };
})();
