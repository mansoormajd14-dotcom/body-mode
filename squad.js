(() => {
  globalThis.mountSquad = ({ body, rows, date, data, valid, note }) => {
    const days = Journey.summary(Journey.span(rows, date, 7)).days;
    function add(tag, text, parent = body) {
      const e = document.createElement(tag);
      e.textContent = text;
      parent.append(e);
      return e;
    }
    function click(title, fn, parent) {
      const b = add("button", title, parent);
      b.onclick = async () => {
        b.disabled = true;
        try {
          await fn();
        } catch (e) {
          if (valid() && e.name !== "AbortError") note(e.message);
        } finally {
          b.disabled = false;
        }
      };
    }
    async function share(text) {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        note("Copied for sharing.");
      }
    }
    const wrapped = add("details", "");
    add("summary", "My year · Explore the last 365 days", wrapped);
    const year = Journey.span(rows, date, 365),
      groups = new Map(),
      months = new Map();
    for (const row of year) {
      const group = PulseCore.muscle(row.exercise_name),
        month = row.date.slice(0, 7);
      groups.set(group, (groups.get(group) || 0) + 1);
      months.set(month, (months.get(month) || 0) + 1);
    }
    const peak = (map) =>
      [...map].sort((a, b) => b[1] - a[1])[0]?.join(" · ") || "No logs yet";
    const slides = [
      ["Training days", Journey.summary(year).days],
      ["Most logged group · sets", peak(groups)],
      ["Busiest month · sets", peak(months)],
      ["Total weight lifted", Journey.summary(year).kg + " kg"],
    ];
    let cursor = 0;
    const slide = add("article", "", wrapped);
    slide.className = "brief";
    function advance() {
      slide.replaceChildren();
      add("small", slides[cursor][0], slide);
      add("strong", slides[cursor][1], slide);
      cursor = (cursor + 1) % slides.length;
    }
    advance();
    click("Next insight →", advance, wrapped);
    const story = add("canvas", "");
    story.width = 1080;
    story.height = 1920;
    story.style.width = "min(100%,210px)";
    const ctx = story.getContext("2d");
    function draw(n) {
      const s = Journey.summary(Journey.span(rows, date, n)),
        g = ctx.createLinearGradient(0, 0, 1000, 1900);
      g.addColorStop(0, "#212329");
      g.addColorStop(1, "#08090b");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 1080, 1920);
      ctx.strokeStyle = "#f9c761";
      ctx.lineWidth = 20;
      ctx.beginPath();
      ctx.arc(940, 480, 470, 0, Math.PI * 2);
      ctx.stroke();
      function line(t, y, size, color = "#fff") {
        ctx.fillStyle = color;
        ctx.font = "900 " + size + "px Arial";
        ctx.fillText(t, 86, y, 915);
      }
      line("BODY MODE   /   " + date, 180, 45, "#ffcd65");
      line(n === 365 ? "MY YEAR" : "LAST " + n + " DAYS", 450, 109);
      line(String(s.days), 850, 315, "#ffcd65");
      line("TRAINING DAYS", 959, 82);
      line(s.sets + " SETS", 1250, 93);
      line(s.kg + " KG LIFTED", 1400, 84);
      line("YES YOU CAN.", 1730, 93, "#ffcd65");
    }
    draw(7);
    const tools = add("div", "");
    for (const n of [7, 30, 365]) click(n + " days", () => draw(n), tools);
    click("Share or download card", async () => {
      const blob = await new Promise((r) => story.toBlob(r));
      if (!blob) return;
      const file = new File([blob], "body-mode.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [file] }))
        await navigator.share({ files: [file] });
      else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = file.name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      }
    });
    const plans = data.gym?.templates || [];
    for (const plan of plans)
      click("Share routine · " + plan.title, () =>
        share(
          plan.title + "\n" + plan.ids.map((i) => BMDemo.names[i]).join("\n"),
        ),
      );
    click("Invite a training partner", () =>
      share("Train with me this week on Body Mode! https://bodymode.net/"),
    );
    const partner = add("details", "");
    add("summary", "Partner session · two people, one screen", partner);
    add(
      "p",
      "Only use with permission. These sets are temporary, separate from your account and cleared on exit.",
      partner,
    );
    const movement = add("input", "", partner);
    movement.placeholder = "Movement";
    movement.maxLength = 80;
    const partnerLoad = add("input", "", partner);
    partnerLoad.type = "number";
    partnerLoad.placeholder = "Kilograms";
    partnerLoad.min = 0;
    partnerLoad.max = 1000;
    partnerLoad.step = "any";
    partnerLoad.required = true;
    const reps = add("input", "", partner);
    reps.type = "number";
    reps.placeholder = "Reps";
    reps.min = 1;
    reps.max = 999;
    reps.required = true;
    const session = add("div", "", partner);
    for (const who of ["A", "B"])
      click(
        "Log for " + who,
        () => {
          if (
            !movement.value.trim() ||
            !partnerLoad.reportValidity() ||
            !reps.reportValidity()
          )
            return note("Enter movement, load and reps.");
          const entry = add(
            "p",
            who +
              " · " +
              movement.value +
              " · " +
              partnerLoad.value +
              " kg × " +
              reps.value,
            session,
          );
          click("Undo", () => entry.remove(), entry);
        },
        partner,
      );
    click("Clear partner session", () => session.replaceChildren(), partner);
    const match=add("details","");
    add("summary","1v1 · Training days this week",match);
    add("p","Compare the last seven days with a friend on this device. Their score is not saved.",match);
    const other=add("input","",match);other.type="number";other.min=0;other.max=7;other.required=true;other.placeholder="Friend’s days (0–7)";
    const result=add("output","",match);
    click("Compare",()=>{if(other.reportValidity())result.textContent=days+" vs "+other.value+" · "+(days===+other.value?"Draw":days>+other.value?"You lead":"Friend leads")},match);
    const send=add("details","");
    add("summary","Send a workout · Spot me",send);
    for(const item of data.gym?.templates||[]){
      const routine=item.ids.map(i=>BMDemo.names[i]).join(" → ");
      add("p",routine,send);click("Share this routine",()=>share("Body Mode · "+routine),send);
    }
    if(!data.gym?.templates?.length)add("p","Save a Smart workout template to share it here.",send);
    click("Ask a partner to spot me",()=>share("Can you spot me for my next set? Please confirm before I start."),send);
    if (!window.BodyModeSquadsEnabled) {
      add("p", "Private squads are not enabled on this build.");
      return;
    }
    add("h3", "Private squads");
    add(
      "p",
      "Members use random aliases. Training days are shared only when you tap Publish. Active status expires after 30 minutes. Refresh for updates.",
    );
    const list = add("div", ""),
      panel = add("div", "");
    async function rpc(action, room = null, target = null, value = 0) {
      const res = await authClient.rpc("bm_team", {
        action,
        room,
        target,
        value,
      });
      if (!valid()) throw Error("Session closed.");
      if (res.error)
        throw Error("Squad unavailable. Check access or invite expiry.");
      return res.data;
    }
    async function load() {
      const teams = await rpc("list");
      list.replaceChildren();
      panel.replaceChildren();
      for (const t of teams) {
        const name = t.room.slice(0, 6);
        if (t.accepted)
          click((t.owner ? "My group " : "Squad ") + name, () => view(t), list);
        else add("p", "Awaiting approval · " + name, list);
        click(
          t.owner ? "Delete group " + name : "Leave " + name,
          async () => {
            if (confirm("This cannot be undone. Continue?")) {
              await rpc("leave", t.room);
              await load();
            }
          },
          list,
        );
      }
    }
    async function view(t, action = "view", target = null, value = 0) {
      const team = await rpc(action, t.room, target, value);
      panel.replaceChildren();
      const total = team.members.reduce((n, m) => n + m.days, 0);
      add(
        "h3",
        "Group goal · " + total + " / " + team.goal + " training days",
        panel,
      );
      if(Number.isInteger(team.streak)){
        add("p","Team streak · "+team.streak+" days. One check-in from anyone each UTC day keeps it going.",panel);
        if(!team.checked)click("Check in for the team",()=>view(t,"checkin"),panel);
      }
      const dj=add("details","",panel);
      add("summary","Gym DJ · Team picks",dj);
      add("p","Share one Spotify track with this group. A new pick replaces yours. Open tracks individually in Spotify.",dj);
      for(const m of team.members.filter(m=>m.accepted&&/^[a-zA-Z0-9]{22}$/.test(m.track||""))){
        const link=add("a",(m.me?"Your":m.alias.slice(0,6)+"’s")+" track ↗",add("p","",dj));
        link.href="https://open.spotify.com/track/"+m.track;link.target="_blank";link.rel="noopener noreferrer";
      }
      const url=add("input","",dj);url.placeholder="https://open.spotify.com/track/…";url.maxLength=400;
      async function publish(track){
        const res=await authClient.rpc("bm_team_pick",{room_id:t.room,track});
        if(!valid())return;
        if(res.error)throw Error("Could not update your pick.");
        await view(t);
      }
      click("Share track with squad",()=>{
        const match=url.value.trim().match(/^https:\/\/open\.spotify\.com\/track\/([A-Za-z0-9]{22})(?:\?.*)?$/);
        if(!match)return note("Paste a Spotify track link.");
        return publish(match[1]);
      },dj);
      click("Remove my pick",()=>publish(null),dj);
      if (team.event)
        add("p", "Meetup · " + new Date(team.event).toLocaleString(), panel);
      if (t.owner)
        click(
          "Set meetup",
          () => {
            const n = prompt("Hours from now (1–8760). Enter 0 to clear.");
            if (n !== null && /^\d+$/.test(n) && +n <= 8760)
              return view(t, "event", null, +n);
          },
          panel,
        );
      if (team.invite)
        click(
          "Share invitation code",
          () => share("Body Mode · Request access with code " + team.invite),
          panel,
        );
      if (t.owner)
        click("Replace code · valid 7 days", () => view(t, "rotate"), panel);
      for (const m of team.members.sort((a, b) => b.days - a.days)) {
        add(
          "p",
          (m.me ? "You · " : "") +
            m.alias.slice(0, 8) +
            (m.accepted
              ? " · " + m.days + " days" + (m.live ? " · Training now" : "")
              : " · Request"),
          panel,
        );
        if (m.accepted && !m.me)
          click(
            "👏 " + m.cheers + " · Toggle cheer",
            () => view(t, "cheer", m.alias),
            panel,
          );
        if (m.me) add("small", m.cheers + " cheers", panel);
        if (t.owner && !m.me) {
          if (!m.accepted)
            click("Accept", () => view(t, "accept", m.alias), panel);
          click("Remove", () => view(t, "remove", m.alias), panel);
        }
      }
      click(
        "Publish my last 7 days · " + days,
        () => view(t, "score", null, days),
        panel,
      );
      click("Clear my score", () => view(t, "score", null, 0), panel);
      click(
        "Share active status · 30 min",
        () => view(t, "live", null, 1),
        panel,
      );
      click("Hide activity", () => view(t, "live"), panel);
      click("Refresh group", () => view(t), panel);
    }
    const goal = add("input", "");
    goal.type = "number";
    goal.min = 1;
    goal.max = 140;
    goal.value = 7;
    goal.required = true;
    goal.setAttribute("aria-label", "Group training days target");
    click("Create squad", async () => {
      if (goal.reportValidity()) {
        await rpc("create", null, null, +goal.value);
        await load();
      }
    });
    const code = add("input", "");
    code.placeholder = "Private invitation code";
    code.setAttribute("aria-label", code.placeholder);
    click("Request access", async () => {
      await rpc("join", null, code.value.trim());
      await load();
    });
    click("Refresh my squads", load);
    load().catch((e) => note(e.message));
  };
})();
