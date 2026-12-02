"use strict";

(async function () {
  const get = id => document.getElementById(id);
  const clientId = window.BodyModeSpotifyClientId;
  if (!clientId) return;

  const redirect = new URL("/music.html", location.origin).href;
  const pendingKey = "bodymode.spotify.oauth";
  const panel = get("spotify-account");
  const connect = get("spotify-connect");
  const disconnect = get("spotify-disconnect");
  const list = get("spotify-playlists");
  const more = get("spotify-more");
  const status = get("spotify-account-status");
  let token;
  let expiresAt;
  let offset = 0;

  panel.hidden = false;

  function randomText() {
    return [...crypto.getRandomValues(new Uint8Array(32))]
      .map(byte => byte.toString(16).padStart(2, "0")).join("");
  }

  function clearConnection(message) {
    token = undefined;
    expiresAt = undefined;
    offset = 0;
    list.replaceChildren();
    more.hidden = true;
    connect.hidden = false;
    disconnect.hidden = true;
    status.textContent = message;
  }

  connect.addEventListener("click", async () => {
    connect.disabled = true;
    try {
      const verifier = randomText();
      const state = randomText();
      const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
      const challenge = btoa(String.fromCharCode(...hash)).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
      sessionStorage.setItem(pendingKey, JSON.stringify({ verifier, state, started: Date.now() }));
      const authorize = new URL("https://accounts.spotify.com/authorize");
      authorize.search = new URLSearchParams({
        client_id: clientId, response_type: "code", redirect_uri: redirect,
        code_challenge_method: "S256", code_challenge: challenge, state,
        scope: "playlist-read-private playlist-read-collaborative"
      });
      location.assign(authorize.href);
    } catch {
      status.textContent = "Could not start Spotify sign-in. Try again in a browser that allows session storage.";
      connect.disabled = false;
    }
  });

  disconnect.addEventListener("click", () => clearConnection("Spotify disconnected from this page."));

  async function loadPlaylists() {
    if (!token || Date.now() >= expiresAt) {
      clearConnection("Your Spotify session expired. Sign in again.");
      return;
    }
    const activeToken = token;
    more.disabled = true;
    try {
      const response = await fetch("https://api.spotify.com/v1/me/playlists?" + new URLSearchParams({ limit: "30", offset: String(offset) }), {
        headers: { Authorization: "Bearer " + activeToken }, cache: "no-store"
      });
      if (token !== activeToken) return;
      if (response.status === 401) {
        clearConnection("Your Spotify session expired. Sign in again.");
        return;
      }
      if (response.status === 403) throw new Error("Spotify has not granted this account playlist access.");
      if (response.status === 429) throw new Error("Spotify is limiting requests. Try again shortly.");
      if (!response.ok) throw new Error("Could not load your Spotify playlists.");
      const page = await response.json();
      if (token !== activeToken) return;
      for (const playlist of page.items || []) {
        if (!playlist || !/^[A-Za-z0-9]{22}$/.test(playlist.id)) continue;
        const item = document.createElement("li");
        const anchor = document.createElement("a");
        anchor.href = "https://open.spotify.com/playlist/" + playlist.id;
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";
        anchor.textContent = playlist.name || "Spotify playlist";
        item.append(anchor);
        if (playlist.public === true) {
          const play = document.createElement("button");
          play.type = "button";
          play.textContent = "Load player";
          play.setAttribute("aria-label", "Load player for " + anchor.textContent);
          play.addEventListener("click", () => {
            get("spotify-url").value = anchor.href;
            get("spotify-form").requestSubmit();
          });
          item.append(play);
        }
        list.append(item);
      }
      offset += (page.items || []).length;
      more.hidden = !page.next;
      status.textContent = list.children.length ? "Choose a playlist." : "No playlists were returned for this account.";
    } catch (error) {
      if (token === activeToken) {
        status.textContent = error.message;
        more.textContent = "Try again";
        more.hidden = false;
      }
    } finally {
      more.disabled = false;
    }
  }

  more.addEventListener("click", () => {
    more.textContent = "Load more playlists";
    loadPlaylists();
  });

  const query = new URLSearchParams(location.search);
  if (!query.has("code") && !query.has("error")) return;
  history.replaceState(null, "", location.pathname);
  try {
    const pending = JSON.parse(sessionStorage.getItem(pendingKey) || "null");
    sessionStorage.removeItem(pendingKey);
    if (!pending || pending.state !== query.get("state") || Date.now() - pending.started > 10 * 60 * 1000) {
      throw new Error("This Spotify sign-in session could not be verified. Start again.");
    }
    if (query.has("error")) throw new Error("Spotify sign-in was cancelled or declined.");
    connect.disabled = true;
    status.textContent = "Connecting Spotify…";
    const response = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST", cache: "no-store",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId, grant_type: "authorization_code", redirect_uri: redirect,
        code: query.get("code"), code_verifier: pending.verifier
      })
    });
    if (!response.ok) throw new Error("Spotify sign-in could not be completed. Try again.");
    const session = await response.json();
    if (typeof session.access_token !== "string" || !Number.isFinite(session.expires_in)) {
      throw new Error("Spotify returned an incomplete session.");
    }
    token = session.access_token;
    expiresAt = Date.now() + session.expires_in * 1000;
    connect.hidden = true;
    disconnect.hidden = false;
    await loadPlaylists();
  } catch (error) {
    status.textContent = error.message;
  } finally {
    connect.disabled = false;
  }
})();
