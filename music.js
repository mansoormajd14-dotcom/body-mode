"use strict";

const byId = id => document.getElementById(id);
const audio = byId("music-audio");
const files = byId("music-files");
const queue = byId("music-queue");
const previous = byId("previous-track");
const next = byId("next-track");
const clear = byId("clear-queue");
const current = byId("current-track");
const musicStatus = byId("music-status");
const tracks = [];
let active = -1;
let audioUrl;

function renderQueue() {
  previous.disabled = active <= 0;
  next.disabled = active < 0 || active >= tracks.length - 1;
  clear.disabled = !tracks.length;
  queue.replaceChildren();
  tracks.forEach((track, index) => {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = track.name;
    if (index === active) button.setAttribute("aria-current", "true");
    button.addEventListener("click", () => selectTrack(index, true));
    item.append(button);
    queue.append(item);
  });
}

function selectTrack(index, start = false) {
  if (!tracks[index]) return;
  audio.pause();
  if (audioUrl) URL.revokeObjectURL(audioUrl);
  active = index;
  audioUrl = URL.createObjectURL(tracks[index]);
  audio.src = audioUrl;
  current.textContent = tracks[index].name;
  musicStatus.textContent = "";
  renderQueue();
  if (start) audio.play().catch(() => {
    if (active === index) musicStatus.textContent = "Press Play to start this track, or try a different audio file.";
  });
}

files.addEventListener("change", () => {
  tracks.push(...files.files);
  files.value = "";
  if (active === -1 && tracks.length) selectTrack(0);
  else renderQueue();
});
previous.addEventListener("click", () => selectTrack(active - 1, true));
next.addEventListener("click", () => selectTrack(active + 1, true));
audio.addEventListener("ended", () => selectTrack(active + 1, true));
audio.addEventListener("error", () => {
  if (active >= 0) musicStatus.textContent = "This audio file could not be played. Try another track.";
});
clear.addEventListener("click", () => {
  active = -1;
  tracks.length = 0;
  audio.pause();
  audio.removeAttribute("src");
  audio.load();
  if (audioUrl) URL.revokeObjectURL(audioUrl);
  audioUrl = undefined;
  current.textContent = "Your queue is empty";
  musicStatus.textContent = "";
  renderQueue();
});

function loadSpotify(value) {
  const status = byId("spotify-status");
  let url;
  try { url = new URL(value); } catch {}
  const match = url?.pathname.match(/^\/(?:intl-[a-z-]+\/)?(track|album|playlist)\/([a-zA-Z0-9]{22})\/?$/);
  if (url?.origin !== "https://open.spotify.com" || !match) {
    status.textContent = "Paste a Spotify song, album, or playlist link.";
    return;
  }
  const [, type, id] = match;
  audio.pause();
  const player = document.createElement("iframe");
  player.title = "Spotify player";
  player.src = "https://open.spotify.com/embed/" + type + "/" + id + "?theme=0";
  player.height = type === "track" ? "152" : "352";
  player.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
  byId("spotify-player").replaceChildren(player);
  const open = byId("spotify-open");
  open.href = "https://open.spotify.com/" + type + "/" + id;
  open.hidden = false;
  status.textContent = "";
}

byId("spotify-form").addEventListener("submit", event => {
  event.preventDefault();
  loadSpotify(byId("spotify-url").value.trim());
});
byId("spotify-default").addEventListener("click", () =>
  loadSpotify("https://open.spotify.com/playlist/37i9dQZF1DX76Wlfdnj7AP"));
