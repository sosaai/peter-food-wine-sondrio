/* ============================================================
   Peter Food & Wine — Service Worker
   Offline-first:
     • HTML  → network-first  (contenuto sempre fresco, fallback offline)
     • CSS/JS/img/font → cache-first  (asset stabili, caricamento rapido)
     • fallback → pagina/offline o asset in cache
   ============================================================ */

const VERSION = 'peter-fw-v2-voice-assistant';
const HTML_CACHE = `${VERSION}-html`;
const ASSET_CACHE = `${VERSION}-assets`;

/* Shell minima messa in cache all'install */
const PRECACHE = [
  './',
  'index.html',
  'la-cantina.html',
  'assets/styles.css',
  'assets/main.js',
  'assets/js/schema.js',
  'assets/img/logo-white.svg',
  'assets/img/logo.svg',
  'assets/img/logo.png',
  'manifest.json'
];

/* ---------- INSTALL ---------- */
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(ASSET_CACHE)
      .then((cache) => cache.addAll(PRECACHE).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

/* ---------- ACTIVATE — pulizia versioni vecchie ---------- */
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

/* ---------- helpers ---------- */
function isHTMLRequest(request) {
  return request.mode === 'navigate' ||
    (request.headers.get('accept') || '').includes('text/html');
}

function isAsset(url) {
  return /\.(?:css|js|png|jpe?g|webp|svg|gif|ico|woff2?|ttf|otf|eot|json)$/i.test(url.pathname);
}

/* ---------- FETCH ---------- */
self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Solo GET, solo stessa origine
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  /* HTML → network-first */
  if (isHTMLRequest(request)) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(HTML_CACHE).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() =>
          caches.match(request).then((cached) =>
            cached || caches.match('index.html')
          )
        )
    );
    return;
  }

  /* CSS/JS/img/font → cache-first */
  if (isAsset(url)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request)
          .then((response) => {
            if (response && response.status === 200) {
              const copy = response.clone();
              caches.open(ASSET_CACHE).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => cached);
      })
    );
    return;
  }

  /* default → stale-while-revalidate leggero */
  event.respondWith(
    caches.match(request).then((cached) => cached || fetch(request).catch(() => cached))
  );
});
