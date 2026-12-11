/* P-MORSE service worker. Bump CACHE_VERSION every time you redeploy changed files. */
const CACHE_VERSION = 'pmorse-v1';

const FILES = [
  './',
  'index.html',
  'encoder.html',
  'live.html',
  'text.html',
  'reference.html',
  'css/style.css',
  'js/common.js',
  'js/encoder.js',
  'js/live.js',
  'js/text.js',
  'js/reference.js',
  'js/index.js',
  'js/offline.js',
  'img/logo.jpg',
  'img/icon-192.png',
  'img/icon-512.png',
  'manifest.json'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_VERSION).then(function (cache) {
      // Add files one by one so one missing file (e.g. an icon) doesn't break everything
      return Promise.allSettled(FILES.map(function (f) { return cache.add(f); }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE_VERSION; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

// Cache first, refresh in the background. Falls back to index.html for page loads.
self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (cached) {
      var network = fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE_VERSION).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () {
        if (cached) return cached;
        if (req.mode === 'navigate') return caches.match('index.html');
        return new Response('', { status: 504, statusText: 'Offline' });
      });
      return cached || network;
    })
  );
});