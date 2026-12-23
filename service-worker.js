"use strict";

const CACHE_NAME = "bodymode-shell-connected-20261223-1";
const APP_SHELL = [
  "/", "/index.html", "/offline.html", "/manifest.webmanifest", "/icon.svg", "/icon-192.png", "/icon-512.png", "/icon-maskable-512.png", "/apple-touch-icon.png",
  "/style.css", "/site-polish.css", "/site-navigation.js", "/style.css?v=2", "/buttons.css", "/buttons.css?v=2", "/presentation.css?v=2", "/presentation.js?v=2", "/translations.js", "/supabase.js", "/supabase.js?v=2", "/pwa.js", "/pwa.js?v=2", "/page-language.js",
  "/exercise-library.js", "/workout-tracker.js", "/workout.js?v=4", "/workout-history.js", "/personal-records.js",
  "/dashboard.html", "/onboarding.html",
  "/billing.html", "/courses.html", "/courses.js?v=4", "/lesson.html", "/music.html", "/spotify-account.js?v=3", "/spotify-config.js", "/spotify-player.js", "/spotify-player.js?v=2", "/spotify-player.css", "/spotify-player.css?v=2", "/exercises.html", "/training-center.js?v=3", "/training-center.css?v=2", "/community.html",
  "/ai-coach/ai.html"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith("bodymode-") && key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (url.searchParams.has("code") || url.searchParams.has("error") || url.searchParams.has("token_hash")) return;
  if (request.mode === "navigate") {
    if (["/music", "/music.html"].includes(url.pathname) &&
        (url.searchParams.has("code") || url.searchParams.has("error"))) return;
    // Keep OAuth and email confirmation parameters out of Cache Storage.
    if (/^\/(login|signup)(\.html)?\/?$/.test(url.pathname)) return;
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok && response.type === "basic") {
          const cache = await caches.open(CACHE_NAME);
          cache.put(request, response.clone());
        }
        return response;
      } catch (_) {
        // These pages need an active account and online data. Use the offline screen on launch.
        if (/^\/(dashboard|exercises|onboarding|billing)(\.html)?\/?$/.test(url.pathname)) {
          return await caches.match("/offline.html");
        }
        return await caches.match(request) || await caches.match(url.pathname) || await caches.match("/offline.html");
      }
    })());
    return;
  }

  if (["script", "style", "image", "font"].includes(request.destination)) {
    event.respondWith((async () => {
      const cached = await caches.match(request);
      if (cached && ['image','font'].includes(request.destination)) return cached;
      const response = await fetch(request).catch(()=>cached);
      if (response?.ok && response.type === "basic") {
        const cache = await caches.open(CACHE_NAME);
        cache.put(request, response.clone());
      }
      return response;
    })());
  }
});
