// Guarda la app para usarla sin señal en la playa. Las fotos, mapas y cotizaciones se guardan a medida que se ven.
const V = 'flori-v5';
const CORE = [
  './',
  'index.html',
  'css/app.css',
  'js/icons.js',
  'js/app.js',
  'fonts/sansita-latin-700-normal.woff2',
  'fonts/sansita-latin-800-normal.woff2',
  'fonts/rosario-latin-wght-normal.woff2',
  'js/data.js',
  'js/content.js',
  'js/fotos.js',
  'js/slides.js',
  'manifest.webmanifest',
  'img/icon.svg',
  'img/icon-192.png',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
];
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(V)
      .then((c) => c.addAll(CORE))
      .then(() => self.skipWaiting()),
  );
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const api = /nominatim|router\.project-osrm|er-api|dolarapi|open-meteo|commons\.wikimedia\.org\/w\/api/.test(u.href);
  if (api) return; // la app guarda esas respuestas por su cuenta
  const sameApp = u.origin === location.origin;
  if (sameApp) {
    // red primero para ver siempre la última versión; si no hay señal, lo guardado
    e.respondWith(
      fetch(e.request)
        .then((r) => {
          const cp = r.clone();
          caches.open(V).then((c) => c.put(e.request, cp));
          return r;
        })
        .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html'))),
    );
    return;
  }
  // tiles, fotos, fuentes y leaflet: lo guardado primero
  e.respondWith(
    caches.match(e.request).then(
      (hit) =>
        hit ||
        fetch(e.request).then((r) => {
          if (r.ok || r.type === 'opaque') {
            const cp = r.clone();
            caches.open(V + '-ext').then((c) => c.put(e.request, cp));
          }
          return r;
        }),
    ),
  );
});
