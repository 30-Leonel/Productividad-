
/* ===================================================
   Service Worker — Mi Gestor de Tiempo
   GitHub Pages + funcionamiento sin conexión
   =================================================== */

const CACHE_NAME = 'gestor-tiempo-v3';

const STATIC_FILES = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png'
];

/* ---------- INSTALACIÓN ---------- */

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(STATIC_FILES);
    })
  );

  self.skipWaiting();
});


/* ---------- ACTIVACIÓN ---------- */

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.map(function (key) {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );

  self.clients.claim();
});


/* ---------- PETICIONES ---------- */

self.addEventListener('fetch', function (event) {

  const request = event.request;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // No interceptar servicios externos
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(request).then(function (cachedResponse) {

      // Si existe en caché, utilizarlo
      if (cachedResponse) {
        return cachedResponse;
      }

      // Si no existe, descargarlo
      return fetch(request).then(function (networkResponse) {

        if (
          networkResponse &&
          networkResponse.status === 200 &&
          networkResponse.type === 'basic'
        ) {
          const copy = networkResponse.clone();

          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(request, copy);
          });
        }

        return networkResponse;

      }).catch(function () {

        // Página principal como respaldo sin Internet
        if (request.mode === 'navigate') {
          return caches.match('./index.html');
        }

        return Response.error();

      });

    })
  );

});
