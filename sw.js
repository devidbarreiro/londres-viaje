// Service worker: caches the app shell and every map tile that has been seen, so the plan and the
// areas already viewed open without signal. Routes and searches always go to the network.
importScripts('media.js');
const VERSION = 'londres-v4';
const TILES = 'londres-tiles-v2';
const MAX_TILES = 900;
const SHELL = [
  './', 'index.html', 'styles.css', 'media.js', 'data.js', 'app.js', 'nav.js',
  'vendor/leaflet.js', 'vendor/leaflet.css',
  'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png',
  'ui-icons/google-maps.svg', 'ui-icons/ui-map-pin.svg', 'ui-icons/ui-locate-fixed.svg', 'ui-icons/ui-maximize.svg', 'ui-icons/ui-bus.svg',
  'ui-icons/ui-train-front.svg', 'ui-icons/ui-footprints.svg', 'ui-icons/ui-house.svg', 'ui-icons/ui-check.svg', 'ui-icons/ui-utensils.svg',
  'ui-icons/ui-landmark.svg', 'ui-icons/ui-ticket.svg', 'ui-icons/ui-sparkles.svg', 'ui-icons/ui-navigation.svg', 'ui-icons/ui-arrow-up-right.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => cache.addAll(SHELL).then(() => {
        // Photos are best effort: one that fails must not stop the install.
        const photos = Object.values(self.LONDRES_MEDIA || {}).flatMap((m) => (m.big ? [m.img, m.big] : [m.img])).concat(['img/big-wbridge.jpg']);
        return Promise.allSettled(photos.map((url) => cache.add(url)));
      }))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION && k !== TILES).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function trimTiles(cache) {
  const keys = await cache.keys();
  const extra = keys.length - MAX_TILES;
  for (let i = 0; i < extra; i++) await cache.delete(keys[i]);
}

async function tileResponse(request) {
  const cache = await caches.open(TILES);
  const hit = await cache.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok) {
    cache.put(request, res.clone()).then(() => trimTiles(cache));
  }
  return res;
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(VERSION);
  const hit = await cache.match(request);
  const network = fetch(request).then((res) => {
    if (res.ok || res.type === 'opaque') cache.put(request, res.clone());
    return res;
  }).catch(() => hit);
  return hit || network;
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (url.hostname === 'tile.openstreetmap.org') {
    event.respondWith(tileResponse(request).catch(() => Response.error()));
    return;
  }

  if (request.mode === 'navigate' && url.origin === self.location.origin) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put('index.html', copy));
          return res;
        })
        .catch(() => caches.match('index.html'))
    );
    return;
  }

  if (url.origin === self.location.origin || url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(staleWhileRevalidate(request));
  }
});
