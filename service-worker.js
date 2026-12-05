const CACHE = "jangphoto-v4";
const ASSETS = [
  "./",
  "./index.html",
  "./dm.html",
  "./style.css",
  "./app.js",
  "./manifest.json",
  "./assets/instagram-logo.png",
  "./assets/1-1.png",
  "./assets/2-1.png",
  "./assets/3-1.png",
  "./assets/4-1.png",
  "./assets/5-1.png",
  "./assets/871087-5ov-1.png",
  "./assets/firefly-gemini-flash-366166-1.png",
  "./assets/pwa/icon-192.png",
  "./assets/pwa/icon-512.png",
  "./assets/pwa/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      Promise.all(
        ASSETS.map((url) =>
          cache.add(url).catch(() => undefined),
        ),
      ),
    ),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))),
    ),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;

  event.respondWith(
    (async () => {
      try {
        const response = await fetch(req, { cache: "no-cache" });
        if (response.ok && response.type === "basic") {
          try {
            const cache = await caches.open(CACHE);
            await cache.put(req, response.clone());
          } catch (error) {
            console.error("Failed to update the service worker cache.", error);
          }
        }
        return response;
      } catch (error) {
        const cache = await caches.open(CACHE);
        const cached = await cache.match(req, { ignoreSearch: true });
        if (cached) return cached;
        throw error;
      }
    })(),
  );
});
