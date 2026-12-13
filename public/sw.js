/* SpotX service worker — κάνει το site "εγκαταστάσιμο" ως app.
 * Κρατάει στην cache μόνο στατικά αρχεία (JS/CSS/fonts/εικόνες games).
 * Το ραδιόφωνο, το chat και τα δεδομένα έρχονται ΠΑΝΤΑ live από το internet.
 */
const VERSION = 'spotx-v2';
// Στον υπολογιστή (localhost) ο service worker δεν χρειάζεται: σβήνει τον εαυτό του
const IS_LOCAL = ['localhost', '127.0.0.1'].includes(self.location.hostname);
const STATIC_CACHE = `${VERSION}-static`;
const PAGES_CACHE = `${VERSION}-pages`;

const OFFLINE_HTML = `<!doctype html><html lang="el"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>SpotX — offline</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#d50e11;color:#fff;
font-family:system-ui,-apple-system,sans-serif;text-align:center;padding:24px}
h1{font-size:44px;margin:0 0 8px;font-weight:900;color:#0b0b0b}p{font-size:17px;max-width:320px;margin:0 auto 22px;line-height:1.5}
button{background:#0b0b0b;color:#ffd400;border:0;padding:14px 26px;font-size:17px;font-weight:900;letter-spacing:.05em}</style></head>
<body><div><h1>OFFLINE 📡</h1><p>Το SpotX χρειάζεται internet για το ραδιόφωνο, το chat και τα games. Έλεγξε τη σύνδεσή σου.</p>
<button onclick="location.reload()">ΔΟΚΙΜΑΣΕ ΞΑΝΑ</button></div></body></html>`;

self.addEventListener('install', (event) => {
  if (IS_LOCAL) {
    self.skipWaiting();
    return;
  }
  event.waitUntil(
    caches
      .open(PAGES_CACHE)
      .then((c) => c.put('/__offline', new Response(OFFLINE_HTML, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  if (IS_LOCAL) {
    event.waitUntil(
      caches
        .keys()
        .then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
        .then(() => self.registration.unregister())
        .then(() => self.clients.matchAll({ type: 'window' }))
        .then((clients) => clients.forEach((c) => c.navigate(c.url))),
    );
    return;
  }
  // σβήνουμε caches παλιών εκδόσεων
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

const isStatic = (url) =>
  url.pathname.startsWith('/_next/static/') ||
  url.pathname.startsWith('/games/') && /\.(webp|png|jpg|svg)$/.test(url.pathname) ||
  url.pathname.startsWith('/pwa-icon/') ||
  /\.(woff2?|ttf)$/.test(url.pathname);

self.addEventListener('fetch', (event) => {
  if (IS_LOCAL) return;
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  // Μόνο το δικό μας domain — όχι stream, Sanity, Pusher κ.λπ.
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/studio')) return;

  // Στατικά αρχεία: πρώτα cache (έχουν hash στο όνομα, δεν αλλάζουν ποτέ)
  if (isStatic(url)) {
    event.respondWith(
      caches.open(STATIC_CACHE).then(async (cache) => {
        const hit = await cache.match(request);
        if (hit) return hit;
        const res = await fetch(request);
        if (res.ok) cache.put(request, res.clone());
        return res;
      }),
    );
    return;
  }

  // Σελίδες: πάντα από το internet· αν δεν υπάρχει, η τελευταία έκδοση ή η σελίδα "offline"
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(PAGES_CACHE).then((c) => c.put(request, copy));
          }
          return res;
        })
        .catch(async () => (await caches.match(request)) || caches.match('/__offline')),
    );
  }
});
