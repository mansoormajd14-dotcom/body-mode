const fs = require("fs"),
  { JSDOM } = require("jsdom"),
  assert = require("node:assert/strict");
const w = new JSDOM("<main></main>", {
  runScripts: "outside-only",
  url: "https://bodymode.net",
}).window;
w.HTMLMediaElement.prototype.pause = function () {};
w.HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
w.HTMLElement.prototype.scrollIntoView = () => {};
let logs = [],
  q = {
    select() {
      return q;
    },
    eq() {
      return q;
    },
    order() {
      return q;
    },
    range() {
      return { data: logs };
    },
    insert(r) {
      logs.unshift({ ...r, completed_at: new Date().toISOString() });
      return {};
    },
  };
Object.assign(w, {
  authClient: {
    from: () => q,
    functions: { invoke: async () => ({ data: { name: "Test", protein: 2 } }) },
  },
  authReady: true,
  db: {},
  storageOK: true,
  main: w.document.querySelector("main"),
  member: { id: "test" },
  today: () => new Date().toLocaleDateString("sv-SE"),
  metrics: {
    calories: "Calories",
    protein: "Protein",
    fat: "Fat",
    carbs: "Carbs",
  },
  page: 0,
  ok: (r) => r.data,
  esc: (x) => x,
  BMDemo: { html: name => "<button class=demo-open>"+name+"</button>", names: Array(80).fill("Squat") },
  save() {},
});
for (const f of [
  "pulse-core.js",
  "gym.js",
  "fuel.js",
  "coach-tools.js",
  "journey.js",
  "day.js",
  "squad.js",
  "reel.js",
  "pulse.js",
])
  w.eval(fs.readFileSync(f, "utf8"));
const el = (s) => w.document.querySelector(s),
  click = async (s) => {
    el(s).click();
    await new Promise((r) => setTimeout(r, 15));
  };
(async () => {
  w.pulseHub();
  await click(".pulse-bar button");
  assert.ok(el(".brief"));
  await click(".daily-cta");
  assert.equal(w.document.querySelectorAll("video").length, 3);
  await click("#lock");
  assert.ok(el("dialog").classList.contains("gym-lock"));
  await click("#lock");
  const first = el("[data-log]").dataset.log;
  await click(".swap");
  assert.notEqual(el("[data-log]").dataset.log, first);
  await click("#keep");
  await click("#schedule");
  assert.equal(w.db.pulse.gym.templates.length, 1);
  assert.ok(w.db.pulse.gym.calendar[w.today()]);
  for (let i = 1; i <= 2; i++) {
    await click("[data-log]");
    el("[name=reps]").value = i;
    el("article form button").click();
    el("article form button")?.click();
    await new Promise((r) => setTimeout(r, 10));
  }
  assert.equal(logs.length, 2);
  assert.equal(logs[0].session_id, logs[1].session_id);
  assert.equal(logs[0].set_number, 2);
  await click("nav button:nth-child(2)");
  await click("#plus");
  assert.equal(w.db.pulse.water[w.today()], 250);
  el("#code").value = "12345678";
  await click("#lookup");
  assert.equal(el("[name=name]").value, "Test");
  await click("nav button:nth-child(3)");
  assert.match(el("dialog").textContent, /2 sets/);
  await click("nav button:nth-child(4)");
  await click("dialog section button");
  assert.equal(w.db.pulse.challenge.n, 7);
  await click("nav button:nth-child(5)");
  for (let i of w.document.querySelectorAll("dialog input")) i.value = 55;
  await click("dialog form button");
  assert.equal(w.db.pulse.sizes[w.today()].Waist, "55");
  await click("nav button:nth-child(6)");
  assert.equal(w.document.querySelectorAll("[type=file]").length, 3);
  for (let i of [8, 9, 10, 11]) {
    await click("nav button:nth-child(" + i + ")");
    assert.ok(el("dialog section").textContent.length > 20);
  }
  await click("nav button:nth-child(13)");
  let prompted=false;
  w.confirm=message=>{prompted=message.includes("quick session");return true};
  await click(".brief-grid+ h3+div button");
  assert.equal(prompted,true);
  assert.equal(w.db.pulse.gym.resume,undefined);
  assert.equal(el("[name=time]").value, "5");
  assert.equal(w.document.querySelectorAll("video").length, 1);
  await click("nav button:nth-child(13)");
  assert.equal(el("header select").options.length, 13);
  w.member = null;
  w.pulseHub();
  assert.equal(el("dialog"), null);
  assert.equal(el(".pulse-bar"), null);
  console.log("DOM OK");
})();
