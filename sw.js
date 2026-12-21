/* Service worker: lets the game be installed and open offline. Same-origin files are fetched from the network first (so a new version shows
   at once, all files from the same version) and fall back to the cache when offline. Bump VERSION to drop old caches. */
const VERSION = 'msc-v2';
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
    try {
      const res = await fetch(r, { cache: 'no-cache' });            // always ask the server (revalidates, cheap when unchanged)
      if (res && res.ok) c.put(r, res.clone());
      return res;
    } catch (err) {
      const hit = await c.match(r, { ignoreSearch: true });       // offline
      if (hit) return hit;
      throw err;
    }
  }));
});
