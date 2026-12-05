// Service worker MarkMatch: halaman selalu diambil dari jaringan lebih dulu agar versi terbaru yang tampil.
// Salinan terakhir disimpan, sehingga aplikasi yang dipasang di layar utama tetap terbuka saat offline.
const CACHE = 'markmatch-v1';
const SHELL = ['./', './manifest.webmanifest', './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  const page = request.mode === 'navigate';
  event.respondWith(
    fetch(request)
      .then(response => {
        if (response.ok) {
          const copy = response.clone();
          // Semua alamat halaman (termasuk ?demo) disimpan sebagai satu salinan
          caches.open(CACHE).then(cache => cache.put(page ? './' : request, copy));
        }
        return response;
      })
      .catch(() => caches.match(page ? './' : request).then(hit => hit || Response.error()))
  );
});
