const CACHE = 'daybook-v17';
const SHELL = ['./', 'index.html', 'style.css', 'app.js', 'core.js', 'look.js', 'roam.js', 'brain.js', 'cat/cat.js', 'cat/coat.js', 'cat/body.js', 'cat/three.js', 'content.js', 'posts.js', 'manifest.webmanifest', 'fonts/archivo.woff2', 'icons/icon-192.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('daybook-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// Own files: newest when online, saved copy when offline. Weather and news are cached by the app itself.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try { const r = await fetch(e.request); if (r.ok) e.waitUntil(cache.put(e.request, r.clone())); return r; }
    catch { return (await cache.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' && await cache.match('index.html')) || Response.error(); }
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(w => w[0] ? w[0].focus() : self.clients.openWindow('./')));
});
