/* Neural Atlas Service Worker — Offline Shell + Live Feed Cache + Versioned Updates */
const BUILD_ID = '__BUILD_ID__';
const APP_CACHE = `neural-atlas-app-${BUILD_ID}`;
const API_CACHE = 'neural-atlas-feeds-v1';

const APP_SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/apple-touch-icon.png',
  '/icon-192.png',
  '/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(APP_CACHE).then((cache) =>
      cache.addAll(APP_SHELL).catch(() => {
        // Ignore individual precache failures so install never blocks
      })
    )
  );
  // Intentionally do NOT call skipWaiting() here so the user gets the
  // "New version ready — Refresh" prompt before switching versions mid-session.
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('neural-atlas-app-') && k !== APP_CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never cache local state sync or version check responses
  if (url.pathname === '/api/state' || url.pathname === '/version.json') {
    return;
  }

  // Live Feeds API: network-first with offline fallback to last fetched feed
  if (url.pathname.startsWith('/api/feeds')) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(API_CACHE).then((cache) => cache.put(request, copy));
          }
          return res;
        })
        .catch(() =>
          caches.open(API_CACHE).then((cache) => cache.match(request)).then(
            (cached) =>
              cached ||
              new Response(
                JSON.stringify({ items: [], fetchedAt: null, status: {}, offline: true }),
                { status: 200, headers: { 'Content-Type': 'application/json' } }
              )
          )
        )
    );
    return;
  }

  // SPA navigation: network-first so revised deployments show up quickly, fallback to cached shell offline
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(APP_CACHE).then((cache) => cache.put('/index.html', copy));
          }
          return res;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  // Hashed build assets & icons: cache-first, populate on miss
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(APP_CACHE).then((cache) => cache.put(request, copy));
        }
        return res;
      });
    })
  );
});
