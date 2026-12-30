const CACHE_NAME = 'dnd55-v3';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg',
  './css/style.css',
  './js/data.js',
  './js/catalog.js',
  './js/subclasses.js',
  './js/storage.js',
  './js/dice.js',
  './js/wizard.js',
  './js/inventory.js',
  './js/levelup.js',
  './js/spells_data.js',
  './js/spells.js',
  './js/sheet.js',
  './js/app.js'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Estratégia Network-First: sempre pega atualizações se tiver internet,
// e usa o cache automaticamente quando você estiver offline.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
