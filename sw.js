const version = "form-offline-10";
const files = [
  "index.html",
  "style.css",
  "app.js",
  "figures.js",
  "anatomy.png",
  "data.js",
  "catalog.js",
  "icons.js",
  "gym.jpg",
  "manifest.webmanifest",
  "192.png",
  "512.png",
  "install.js",
];
for (let i = 0; i < 350; i++) {
  if (i < 15 || i > 17)
    files.push("moves/" + i + "-0.jpg", "moves/" + i + "-1.jpg");
}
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
