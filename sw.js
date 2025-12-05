// sw.js
const CACHE_NAME = 'nivel-pwa-cache-v1';
// Lista de archivos para guardar en la caché
const urlsToCache = [
  '/',
  '/index.html',
  '/styles.css',
  '/app.js',
  '/manifest.json',
  '/icon.png', 
  '/icon-512.png'
];

// Evento 'install': se dispara cuando se instala el SW
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Cache abierta, añadiendo recursos...');
        return cache.addAll(urlsToCache);
      })
  );
  // Forzar que el Service Worker se active inmediatamente
  self.skipWaiting(); 
});

// Evento 'activate': se dispara cuando el SW se activa
self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    // Eliminar cachés viejas
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            console.log('Eliminando caché vieja:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  // Reclamar clientes para que las páginas abiertas usen el nuevo SW
  return self.clients.claim(); 
});

// Evento 'fetch': se dispara por cada solicitud de la página
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Si el recurso está en caché, lo devuelve
        if (response) {
          return response;
        }
        // Si no está, lo busca en la red
        return fetch(event.request);
      })
  );
});