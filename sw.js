/* Service worker: lets the game be installed and open offline. Same-origin files are served from the cache and refreshed
   in the background (so an update shows on the next open). Bump VERSION to drop old caches. */
const VERSION = 'msc-v1';
// on install, cache the page and every local script / stylesheet it names, so the very first visit already works offline
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    const html = await (await fetch('./index.html', { cache: 'no-cache' })).text();
    const files = ['./', './index.html', './manifest.webmanifest', ...[...html.matchAll(/(?:src|href)="([^"#?:]+\.(?:js|css|png|webmanifest))"/g)].map((m) => m[1])];
    await Promise.all([...new Set(files)].map((f) => c.add(f).catch(() => {})));
  })().catch(() => {}));
});
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async (c) => {
    const hit = await c.match(r, { ignoreSearch: true });
    const net = fetch(r).then((res) => { if (res && res.ok) c.put(r, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});
