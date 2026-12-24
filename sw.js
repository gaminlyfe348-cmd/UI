const CACHE = 'daybook-v30';
// A fingerprint of the files below. npm test says what to put here when one of them changes.
const FILES = 'fb475454e963';
const SHELL = ['./', 'index.html', 'style.css', 'app.js', 'core.js', 'look.js', 'roam.js', 'brain.js', 'hearts.js', 'stats.js', 'treat.js', 'joy.js', 'glow.js', 'help.js', 'clean.js', 'cat/cat.js', 'cat/coat.js', 'cat/body.js', 'cat/three.js', 'content.js', 'posts.js', 'manifest.webmanifest', 'fonts/archivo.woff2', 'icons/icon-192.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('daybook-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// Own files: the saved copy at once, so a weak signal cannot hold up opening. The network is only for files not saved yet.
// A new version arrives when sw.js changes: it saves every file afresh, and the next opening uses them.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), hit = await cache.match(e.request, { ignoreSearch: true });
    if (hit) return hit;
    try { const r = await fetch(e.request); if (r.ok) e.waitUntil(cache.put(e.request, r.clone())); return r; }
    catch { return (e.request.mode === 'navigate' && await cache.match('index.html')) || Response.error(); }
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(w => w[0] ? w[0].focus() : self.clients.openWindow('./')));
});
