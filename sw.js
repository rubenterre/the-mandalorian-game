const CACHE_NAME = "v2_cache_the_mandalorian_pwa";

const urlsToCache = [
  "./",
  "./index.html",
  "./main.js",
  "./js/script.js",
  "./styles/style.css",
  "./favicons/favicon_16x16@1x.png",
  "./favicons/favicon_32x32@1x.png",
  "./favicons/favicon_48x48@1x.png",
  "./favicons/favicon_96x96@1x.png",
  "./favicons/favicon_144x144@1x.png",
  "./favicons/favicon_180x180@1x.png",
  "./favicons/favicon_192x192@1x.png",
  "./favicons/favicon_512x512@1x.png",
  "./favicons/favicon_1024x1024@1x.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(urlsToCache))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  const cacheWhitelist = [CACHE_NAME];

  e.waitUntil(
    caches
      .keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames.map((cacheName) => {
            if (!cacheWhitelist.includes(cacheName)) {
              return caches.delete(cacheName);
            }
          })
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  e.respondWith(
    caches.match(e.request).then((res) => {
      if (res) return res;
      return fetch(e.request);
    })
  );
});
