// Cava Lab files — offline helper (service worker).
// Keeps the app itself available offline. Lab data is NOT stored here;
// it lives in the browser's IndexedDB and is only fetched when you press Refresh.
const CACHE = 'cava-lab-files-v1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/mark.svg',
  './icons/favicon-64.png', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return; // never touch Google requests
  // Network first (so updates on GitHub arrive), fall back to the saved copy when offline
  e.respondWith(fetch(e.request).then(res => {
    const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});
