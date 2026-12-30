const fs = require("fs"),
  assert = require("node:assert/strict"),
  { JSDOM } = require("jsdom");
for (const page of ["index.html", "iphone.html"]) {
  const html = fs.readFileSync("public-site/" + page, "utf8");
  for (const file of ["gym.js", "pulse.js", "spotify-account.js", "journey.js"])
    assert.ok(html.includes("/" + file));
}
const w = new JSDOM(fs.readFileSync("public-site/iphone.html", "utf8"), {
  pretendToBeVisual: true,
  runScripts: "outside-only",
  url: "https://bodymode.net/",
}).window;
const id = "0123456789012345678901",
  calls = [];
w.HTMLDialogElement.prototype.close = function () {
  this.open = false;
};
w.HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
const pause = () => new Promise((r) => setTimeout(r, 32));
Object.assign(w, {
  member: { id: "user" },
  supabaseClient: {
    auth: {
      onAuthStateChange() {},
      getUser: async () => ({ data: { user: w.member } }),
    },
  },
  db: {},
  BodyModeSpotifyClientId: "demo",
  spotifyReady() {},
  openSpotifyDock() {
    w.onDockMode("device");
  },
  save() {},
  toast() {},
  fetch: async (url, o) => {
    calls.push([url, o]);
    const data = url.includes("devices")
      ? { devices: [{ id: "phone", name: "Phone", is_active: true }] }
      : url.includes("playlists")
        ? { items: [{ name: "Energy", id }] }
        : {
            is_playing: true,
            item: {
              name: "Test 1",
              duration_ms: 100000,
              artists: [{ name: "Artist" }],
              id,
            },
            progress_ms: 3000,
            shuffle_state: false,
            repeat_state: "off",
          };
    return { ok: true, status: 200, json: async () => data };
  },
});
w.sessionStorage.setItem(
  "bodymode.spotify.session",
  JSON.stringify({
    owner: "user",
    token: "mock",
    expiresAt: Date.now() + 400000,
  }),
);
(async () => {
  w.eval(fs.readFileSync("spotify-account.js", "utf8"));
  await pause();
  const host = w.document.createElement("div");
  w.document.body.append(host);
  const stop = w.mountSoundtrack(host);
  await pause();
  const q = (s) => host.querySelector(s);
  assert.equal(q("strong").textContent, "Test 1");
  const device = q("select");
  assert.equal(device.value,"phone");
  assert.equal(device.closest("details"),null);
  device.value = "phone";
  device.onchange({ target: device });
  await pause();
  assert.equal(w.sessionStorage.getItem("bm.spotify.device.user"),"phone");
  for (const [selector, url] of [
    [".shuffle", "shuffle?state=true&device_id=phone"],
    [".repeat", "repeat?state=context&device_id=phone"],
    [".next", "next?device_id=phone"],
    [".play", "pause?device_id=phone"],
  ]) {
    q(selector).click();
    await pause();
    assert.ok(calls.at(-1)[0].endsWith(url), calls.at(-1)[0]);
  }
  q("input").value = "5500";
  q("input").onchange({ target: q("input") });
  await pause();
  assert.ok(calls.at(-1)[0].endsWith("seek?position_ms=5500&device_id=phone"));
  const pick = q(".stages select");
  pick.value = id;
  pick.onchange();
  q(".stages button").click();
  await pause();
  assert.equal(
    JSON.parse(calls.at(-1)[1].body).context_uri,
    "spotify:playlist:" + id,
  );
  const mood=q('[aria-label="Beast playlist"]');
  mood.value=id;mood.onchange();
  assert.equal(w.db.spotifyStages.Beast,id);
  w.document.querySelector("#spotify-disconnect").click();
  assert.equal(q("strong"), null);
  stop();
  console.log("Spotify mock OK");
  w.close();
})().catch((e) => {
  console.error(e);
  w.close();
  process.exitCode = 1;
});
