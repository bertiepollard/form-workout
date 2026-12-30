const version = "form-offline-14";
const files = [
  "index.html",
  "style.css",
  "app.js",
  "membership.js",
  "clips.js",
  "sports.png",
  "data.js",
  "catalog.js",
  "icons.js",
  "gym.jpg",
  "manifest.webmanifest",
  "192.png",
  "512.png",
  "install.js",
];
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(version)
      .then((cache) => cache.addAll(files))
      .then(() => self.skipWaiting()),
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith("form-offline-") && key !== version)
          await caches.delete(key);
      }
      await self.clients.claim();
    })(),
  );
});
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.pathname.startsWith("/api/")) return;
  if (url.origin !== location.origin) return;
  if (url.pathname === new URL(self.registration.scope).pathname)
    url.pathname += "index.html";
  event.respondWith(
    caches
      .open(version)
      .then(
        async (cache) =>
          (await cache.match(url.href, { ignoreSearch: true })) ||
          fetch(event.request),
      ),
  );
});
