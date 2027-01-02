const CACHE = 'att-v1';
const LIB = 'https://cdnjs.cloudflare.com/ajax/libs/html5-qrcode/2.3.8/html5-qrcode.min.js';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', LIB])));
  self.skipWaiting();
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.url === LIB) {
    e.respondWith(caches.match(LIB).then(r => r || fetch(req)));
  } else if (req.mode === 'navigate') {
    const net = fetch(req).then(res => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put('./', copy));
      }
      return res;
    });
    const saved = () => caches.match('./');
    const slow = new Promise(done => setTimeout(done, 3000)).then(saved);
    e.respondWith(Promise.race([net, slow.then(r => r || net)]).catch(saved));
  }
});
