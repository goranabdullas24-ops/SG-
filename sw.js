// SG Mamosta: keeps the app pages on the phone so the kiosk opens without internet.
// Pages are fetched fresh when online; the saved copy is used only when offline.
const C = 'sg-mamosta-v2';
const FILES = ['./', 'index.html', 'kiosk.html', 'frame.html', 'icon.png', 'apple-touch-icon.png', 'manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin === location.origin) {
    e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: u.pathname.endsWith('frame.html') })));
  } else if (u.hostname === 'cdn.jsdelivr.net') {
    // face recognition and QR libraries: keep a copy for offline use
    e.respondWith(caches.match(e.request).then(m => m || fetch(e.request).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; })));
  }
});
