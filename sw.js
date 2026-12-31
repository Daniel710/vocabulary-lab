const CACHE = "vocab-lab-v16";
const files = [
  "./account.html",
  "./access.js",
  "./player.js",
  "./cloud-config.js",
  "./supabase.js",
  "./",
  "./index.html",
  "./data.js",
  "./word-data.js",
  "./relations.js",
  "./relations.css",
  "./words.html",
  "./art.js",
  "./hunter.html",
  "./hunter.css",
  "./hunter.js",
  "./learning.js",
  "./meetings.js",
  "./campaign.js",
  "./arena.js",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
];
self.addEventListener("install", (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await cache.addAll(
        files.map(
          (file) =>
            new Request(new URL(file, self.location.href), { cache: "reload" }),
        ),
      );
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      await caches.delete("vocab-lab-v1");
      await caches.delete("vocab-lab-v2");
      await caches.delete("vocab-lab-v3");
      await caches.delete("vocab-lab-v4");
      await caches.delete("vocab-lab-v5");
      await caches.delete("vocab-lab-v6");
      await caches.delete("vocab-lab-v7");
      await caches.delete("vocab-lab-v8");
      await caches.delete("vocab-lab-v9");
      await caches.delete("vocab-lab-v10");
      await caches.delete("vocab-lab-v11");
      await caches.delete("vocab-lab-v12");
      await caches.delete("vocab-lab-v13");
      await caches.delete("vocab-lab-v14");
      await caches.delete("vocab-lab-v15");
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  if (
    event.request.method === "GET" &&
    new URL(event.request.url).origin === location.origin
  )
    event.respondWith(
      caches
        .open(CACHE)
        .then(
          async (cache) =>
            (await cache.match(event.request)) || fetch(event.request),
        ),
    );
});
