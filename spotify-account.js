"use strict";

(async function () {
  const get = id => document.getElementById(id);
  const clientId = window.BodyModeSpotifyClientId;
  if (!clientId) return;

  const redirect = new URL("/music.html", location.origin).href;
  const pendingKey = "bodymode.spotify.oauth";
  const savedKey = "bodymode.spotify.session";
  const auth = window.supabaseClient?.auth;
  const panel = get("spotify-account");
  const connect = get("spotify-connect");
  const disconnect = get("spotify-disconnect");
  const list = get("spotify-playlists");
  const more = get("spotify-more");
  const status = get("spotify-account-status");
  let token;
  let expiresAt;
  let offset = 0;
  let selectedPlaylist;
  let songOffset = 0;
  let songRequest = 0;

  let owner = null;
  let authChanged = false;

  auth?.onAuthStateChange((event, session) => {
    if (event === "INITIAL_SESSION" || !owner || owner === session?.user?.id) return;
    owner = null;
    authChanged = true;
    clearConnection("Sign in to Body Mode to restore your Spotify connection.");
  });

  function readSavedSession() {
    try {
      return JSON.parse(sessionStorage.getItem(savedKey) || "null");
    } catch {
      return null;
    }
  }

  function showConnection(session) {
    token = session.token;
    expiresAt = session.expiresAt;
    connect.hidden = true;
    disconnect.hidden = false;
    return loadPlaylists();
  }

  function randomText() {
    return [...crypto.getRandomValues(new Uint8Array(32))]
      .map(byte => byte.toString(16).padStart(2, "0")).join("");
  }

  function clearConnection(message) {
    try { sessionStorage.removeItem(savedKey); } catch {}
    token = undefined;
    expiresAt = undefined;
    offset = 0;
    list.replaceChildren();
    selectedPlaylist = undefined;
    songRequest++;
    get("spotify-songs").hidden = true;
    get("spotify-song-list").replaceChildren();
    get("spotify-song-title").textContent = "";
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
      sessionStorage.setItem(pendingKey, JSON.stringify({ verifier, state, owner, started: Date.now() }));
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

  disconnect.addEventListener("click", () => clearConnection("Spotify disconnected."));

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
        const browse = document.createElement("button");
        browse.type = "button";
        browse.textContent = "Choose song";
        browse.setAttribute("aria-label", "Choose a song from " + anchor.textContent);
        browse.addEventListener("click", () => selectPlaylist(playlist));
        item.append(browse);
        if (playlist.public === true) {
          const play = document.createElement("button");
          play.type = "button";
          play.textContent = "Load player";
          play.setAttribute("aria-label", "Load player for " + anchor.textContent);
          play.addEventListener("click", () => {
            get("spotify-url").value = anchor.href;
            get("spotify-form").requestSubmit();
            get("spotify-player").scrollIntoView({ block: "nearest" });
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

  const songMore = get("spotify-song-more");
  const songList = get("spotify-song-list");
  const songStatus = get("spotify-song-status");

  function selectPlaylist(playlist) {
    selectedPlaylist = playlist.id;
    songOffset = 0;
    songList.replaceChildren();
    get("spotify-song-title").textContent = playlist.name || "Playlist songs";
    get("spotify-songs").hidden = false;
    songMore.hidden = true;
    get("spotify-song-title").focus();
    return loadSongs();
  }

  async function loadSongs() {
    if (!selectedPlaylist) return;
    if (!token || Date.now() >= expiresAt) {
      clearConnection("Your Spotify session expired. Sign in again.");
      return;
    }
    const request = ++songRequest;
    songMore.disabled = true;
    songStatus.textContent = "Loading songs…";
    try {
      const query = new URLSearchParams({ limit: "30", offset: String(songOffset) });
      const response = await fetch("https://api.spotify.com/v1/playlists/" + selectedPlaylist + "/items?" + query, {
        headers: { Authorization: "Bearer " + token }, cache: "no-store"
      });
      if (request !== songRequest) return;
      if (response.status === 401) {
        clearConnection("Your Spotify session expired. Sign in again.");
        return;
      }
      if (response.status === 403) {
        songStatus.textContent = "Spotify shares song lists here for playlists you own or collaborate on. Open this playlist in Spotify to choose a song.";
        return;
      }
      if (!response.ok) throw new Error("Could not load songs from Spotify. Try again.");
      const page = await response.json();
      if (request !== songRequest) return;
      for (const entry of page.items || []) {
        const track = entry.item || entry.track;
        if (entry.is_local || !track || track.type !== "track" || !/^[A-Za-z0-9]{22}$/.test(track.id)) continue;
        const item = document.createElement("li");
        const link = document.createElement("a");
        link.href = "https://open.spotify.com/track/" + track.id;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = track.name || "Spotify track";
        const play = document.createElement("button");
        play.type = "button";
        play.textContent = "Load song";
        play.setAttribute("aria-label", "Load " + link.textContent + " in the Spotify player");
        play.addEventListener("click", () => {
          get("spotify-url").value = link.href;
          get("spotify-form").requestSubmit();
          get("spotify-player").focus();
          get("spotify-player").scrollIntoView({ block: "nearest" });
          songStatus.textContent = "Loaded " + link.textContent + ". Press Play in the Spotify player.";
        });
        item.append(link, play);
        songList.append(item);
      }
      songOffset += (page.items || []).length;
      songMore.textContent = "Load more songs";
      songMore.hidden = !page.next;
      songStatus.textContent = songList.children.length ? "" : "No Spotify tracks are available on this page of the playlist.";
    } catch (error) {
      if (request === songRequest) {
        songStatus.textContent = error.message;
        songMore.textContent = "Retry loading songs";
        songMore.hidden = false;
      }
    } finally {
      if (request === songRequest) songMore.disabled = false;
    }
  }

  songMore.addEventListener("click", loadSongs);

  more.addEventListener("click", () => {
    more.textContent = "Load more playlists";
    loadPlaylists();
  });

  const query = new URLSearchParams(location.search);
  try {
    const result = await auth?.getUser();
    owner = result?.data?.user?.id || null;
  } catch {}
  panel.hidden = false;
  if (!query.has("code") && !query.has("error")) {
    const saved = readSavedSession();
    if (owner && saved?.owner === owner && typeof saved.token === "string" && saved.expiresAt > Date.now()) {
      await showConnection(saved);
    } else if (saved) {
      clearConnection("Sign in with Spotify to see your playlists.");
    }
    return;
  }
  history.replaceState(null, "", location.pathname);
  try {
    const pending = JSON.parse(sessionStorage.getItem(pendingKey) || "null");
    sessionStorage.removeItem(pendingKey);
    if (!pending || pending.state !== query.get("state") || Date.now() - pending.started > 10 * 60 * 1000) {
      throw new Error("This Spotify sign-in session could not be verified. Start again.");
    }
    const connectingOwner = pending.owner ?? null;
    if (connectingOwner !== owner) throw new Error("Your Body Mode account changed. Connect Spotify again.");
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
    if (authChanged || connectingOwner !== owner) throw new Error("Your Body Mode account changed. Connect Spotify again.");
    const saved = { owner, token: session.access_token, expiresAt: Date.now() + session.expires_in * 1000 };
    if (owner) {
      try { sessionStorage.setItem(savedKey, JSON.stringify(saved)); } catch {}
    }
    await showConnection(saved);
  } catch (error) {
    status.textContent = error.message;
  } finally {
    connect.disabled = false;
  }
})();
