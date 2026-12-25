const CACHE_NAME = "sifirpop-v13";
const APP_FILES = [
  "./",
  "./index.html",
  "./style.css",
  "./script.js",
  "./manifest.webmanifest",
  "./sifirpop-banner.png",
  "./sifirpop-background.jpeg",
  "./assets/student-score.png",
  "./assets/level-lives.png",
  "./assets/level and lives.png",
  "./assets/start-panel.png",
  "./assets/game-panels.png",
  "./assets/paparan permainan.png",
  "./assets/login.png",
  "./assets/start-button-new.png",
  "./assets/game over.png",
  "./assets/start-button.png",
  "./assets/mula.png",
  "./assets/2.png",
  "./assets/3.png",
  "./assets/4.png",
  "./assets/5.png",
  "./assets/6.png",
  "./assets/7.png",
  "./assets/8.png",
  "./assets/9.png",
  "./assets/10.png",
  "./assets/11.png",
  "./assets/12.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request).then((response) => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
      }
      return response;
    }).catch(() => caches.match(event.request))
  );
});
