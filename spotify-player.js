"use strict";

(() => {
const byId = id => document.getElementById(id);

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
  const player = byId("spotify-player");
  player.src = "https://open.spotify.com/embed/" + type + "/" + id + "?theme=0";
  player.height = type === "track" ? "152" : "352";
  const open = byId("spotify-open");
  open.href = "https://open.spotify.com/" + type + "/" + id;
  status.textContent = "";
}

byId("spotify-form").addEventListener("submit", event => {
  event.preventDefault();
  loadSpotify(byId("spotify-url").value.trim());
});
byId("spotify-default").addEventListener("click", () =>
  loadSpotify("https://open.spotify.com/playlist/37i9dQZF1DX76Wlfdnj7AP"));

})();
