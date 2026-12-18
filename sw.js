const CACHE = 'cib-v15';
const SHELL = ['./','index.html','style.css','data.js','glass.js','virgin.js','flavors.js','app.js','crea.js','twist.js','shop.js','cocktail3d.js','vendor/three.module.min.js','soiree.js','vendor/qrcode.js','menu.html','menu.js','manifest.json','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const url = new URL(r.url);
  // Polices Google : cache au premier passage, puis hors ligne
  if (url.host.endsWith('googleapis.com') || url.host.endsWith('gstatic.com')) {
    e.respondWith(caches.open(CACHE).then(c => c.match(r).then(hit => hit || fetch(r).then(res => { c.put(r, res.clone()); return res; }))));
    return;
  }
  if (url.origin !== location.origin) return;
  // Réseau d'abord (pour recevoir les mises à jour), cache si hors ligne
  // no-cache : redemande toujours au serveur (GitHub Pages garde 10 min en cache sinon)
  e.respondWith(fetch(r, {cache:'no-cache'}).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); return res; })
    .catch(() => caches.match(r, {ignoreSearch:true}).then(hit => hit || caches.match('index.html'))));
});
