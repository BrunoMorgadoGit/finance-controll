const CACHE_NAME = "meu-mes-shell-v5";
const CACHE_PREFIX = "meu-mes-shell-";
const APP_FILES = [
  "./",
  "./index.html",
  "./styles.css",
  "./preferences.js",
  "./i18n.js",
  "./app.js",
  "./manifest.webmanifest",
  "./manifest.en.webmanifest",
  "./icons/icon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];
const ALLOWED_PATH_SUFFIXES = new Set([
  "/",
  "/index.html",
  "/styles.css",
  "/preferences.js",
  "/i18n.js",
  "/app.js",
  "/manifest.webmanifest",
  "/manifest.en.webmanifest",
  "/icons/icon.svg",
  "/icons/icon-192.png",
  "/icons/icon-512.png"
]);

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const scopePath = new URL(self.registration.scope).pathname.replace(/\/$/, "");
  const relativePath = url.pathname.startsWith(scopePath)
    ? url.pathname.slice(scopePath.length) || "/"
    : url.pathname;
  if (!ALLOWED_PATH_SUFFIXES.has(relativePath)) return;

  const cacheKey = new URL(relativePath === "/" ? "./" : "." + relativePath, self.registration.scope).toString();

  event.respondWith(
    fetch(request)
      .then(response => {
        if (response && response.ok && response.status === 200 && response.type === "basic") {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(cacheKey, copy));
        }
        return response;
      })
      .catch(() => caches.match(cacheKey).then(cached => cached || (request.mode === "navigate" ? caches.match("./index.html") : undefined)))
  );
});
