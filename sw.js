const CACHE = "bloom-v1";

const FILES = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192(1).png",
  "./icon-512(1).png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(FILES))
  );
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key =>
          key.startsWith("bloom-") && key !== CACHE
        ).map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  if (new URL(event.request.url).origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request).catch(() =>
      caches.match(event.request).then(response =>
        response || (
          event.request.mode === "navigate"
            ? caches.match("./index.html")
            : Response.error()
        )
      )
    )
  );
});
