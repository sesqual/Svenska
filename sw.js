const CACHE_NAME = 'svenska-offline-v15';
const APP_FILES = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './sync.js',
  './images.js',
  './manifest.webmanifest',
  './icon.png',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(async cache => {
        await Promise.all(APP_FILES.map(async path => {
          const request = new Request(path, { cache: 'reload' });
          const response = await fetch(request);
          if (!response.ok) throw new Error('Datei konnte nicht geladen werden: ' + path);
          await cache.put(path, response);
        }));
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith('svenska-offline-') && key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

// Online immer die aktuelle Version laden; offline auf die letzte lokale Version zurückgreifen.
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(request, { cache: 'no-store' }).then(response => {
      if (response && response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
      }
      return response;
    }).catch(async () => {
      const cached = await caches.match(request);
      if (cached) return cached;
      throw new Error('Offline und keine gespeicherte Version vorhanden.');
    })
  );
});
