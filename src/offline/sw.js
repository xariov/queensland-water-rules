// Offline support. The build prepends three constants (see precache.ts):
// CACHE_PREFIX, CACHE (this build's cache name) and PRECACHE_URLS (the
// app shell). Install caches the whole app shell, so the app loads
// offline after a single visit; activate removes this app's caches from
// older builds. Hashed assets are immutable (cache-first); pages go
// network-first so new deploys are picked up immediately. A failed
// response (404, 500, 503) is passed to the page but never replaces the
// cached copy, so offline launches keep the last good page.

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      // Bypass the HTTP cache so a new deploy never precaches a stale page.
      .then((cache) => cache.addAll(PRECACHE_URLS.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      // Only this app's caches: other apps on the same github.io origin
      // share this cache storage.
      .then((names) =>
        Promise.all(
          names
            .filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE)
            .map((name) => caches.delete(name)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (url.pathname.includes('/assets/')) {
    event.respondWith(
      caches.open(CACHE).then(async (cache) => {
        const hit = await cache.match(event.request);
        if (hit) return hit;
        const response = await fetch(event.request);
        if (response.ok) cache.put(event.request, response.clone());
        return response;
      }),
    );
  } else {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          // Only a successful response updates the cached copy, so a
          // one-off 404 or 503 never replaces the page offline launches use.
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => caches.match(event.request)),
    );
  }
});
