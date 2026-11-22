// Coinhold service worker: makes the app work offline and load instantly.
// Bump VERSION on every release so phones pick up the new files.
const VERSION = 'coinhold-v3';
const FILES = [ "./", "index.html", "app.css", "app.js", "manifest.webmanifest", "fonts/grenzegotisch-latin.woff2", "fonts/inter-latin.woff2", "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png", "art/app-icon.svg", "art/building-gold-mine-1.svg", "art/building-gold-mine-2.svg", "art/building-gold-mine-3.svg", "art/building-gold-mine-4.svg", "art/building-guild-hall-1.svg", "art/building-guild-hall-2.svg", "art/building-guild-hall-3.svg", "art/building-guild-hall-4.svg", "art/building-market-1.svg", "art/building-market-2.svg", "art/building-market-3.svg", "art/building-market-4.svg", "art/building-trading-post-1.svg", "art/building-trading-post-2.svg", "art/building-trading-post-3.svg", "art/building-trading-post-4.svg", "art/building-workshop-1.svg", "art/building-workshop-2.svg", "art/building-workshop-3.svg", "art/building-workshop-4.svg", "art/castle-gatehouse-day.svg", "art/castle-gatehouse-night.svg", "art/castle-moat-day.svg", "art/castle-moat-night.svg", "art/castle-palisade-day.svg", "art/castle-palisade-night.svg", "art/castle-stone-day.svg", "art/castle-stone-night.svg", "art/dragon-orange-defeated.svg", "art/dragon-orange-hit.svg", "art/dragon-orange-idle.svg", "art/dragon-red-defeated.svg", "art/dragon-red-hit.svg", "art/dragon-red-idle.svg", "art/dragon-violet-defeated.svg", "art/dragon-violet-hit.svg", "art/dragon-violet-idle.svg", "art/keep-stage-1.svg", "art/keep-stage-2.svg", "art/keep-stage-3.svg", "art/keep-stage-4.svg", "art/scene-birds.svg", "art/scene-cloud.svg", "art/scene-gold-tree.svg", "art/scene-hills.svg", "art/scene-house.svg", "art/scene-moon.svg", "art/scene-sun.svg", "art/scene-tree.svg" ];

self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Same-origin GETs only: serve from cache straight away, refresh the cache in the background.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  const key = req.mode === 'navigate' ? 'index.html' : req;
  e.respondWith(caches.open(VERSION).then(async cache => {
    const hit = await cache.match(key, { ignoreSearch: true });
    const fresh = fetch(req).then(res => { if (res.ok && res.type === 'basic') cache.put(key, res.clone()); return res; }).catch(() => hit);
    return hit || fresh;
  }));
});
