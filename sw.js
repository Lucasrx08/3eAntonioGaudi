const cacheName = 'ma3e-connexion-directe-1';
const publicShell = [
  'index.html', 'classe.css', 'classe.js', 'bs-logo.png', 'manifest.webmanifest',
  'fonts/bricolage.woff2', 'fonts/dm-sans.woff2', 'icons/ma3e-192.png', 'icons/ma3e-512.png',
  'guides.json', 'orientation-reperes.json', 'calendar.json', 'resources.json'
].map(path => new URL(path, self.registration.scope).href);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(publicShell)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('ma3e-') && key !== cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;
  url.search = '';
  const navigation = request.mode === 'navigate';
  const index = new URL('index.html', self.registration.scope).href;
  if (!navigation && !publicShell.includes(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    try {
      const response = await fetch(request);
      if (response.ok && (!navigation || !new URL(request.url).search)) {
        await cache.put(navigation ? index : url.href, response.clone());
      }
      return response;
    } catch {
      const saved = await cache.match(navigation ? index : url.href);
      return saved || Response.error();
    }
  })());
});
