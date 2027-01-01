const APP = 'senderos-app', MAPA = 'senderos-mapa', TOPE = 3000;
const ARCHIVOS = ['./', 'index.html', 'estilo.css', 'logica.js', 'app.js', 'leaflet.js', 'leaflet.css', 'suncalc.js', 'icono.svg', 'manifest.webmanifest'];

self.addEventListener('install', e => e.waitUntil(caches.open(APP).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // La app: primero internet, para recibir las mejoras; sin señal, la copia.
  if (u.origin === location.origin) return e.respondWith(
    fetch(e.request).then(async r => {
      if (r.ok) await (await caches.open(APP)).put(e.request, r.clone());
      return r;
    }).catch(async () => await caches.match(e.request, { ignoreSearch: true }) || Response.error()));
  // El mapa: lo ya visto queda guardado y sirve sin señal.
  if (/tile\.openstreetmap|opentopomap|waymarkedtrails/.test(u.hostname)) e.respondWith(
    caches.open(MAPA).then(async c => {
      const clave = e.request.url.replace(/\/\/[abc]\.tile/, '//a.tile');
      const vieja = await c.match(clave);
      if (vieja) return vieja;
      const r = await fetch(e.request);
      if (r.ok) e.waitUntil(c.put(clave, r.clone()).then(() => Math.random() < .02 && recortar(c)));
      return r;
    }));
});
async function recortar(c) {
  const k = await c.keys();
  await Promise.all(k.slice(0, Math.max(0, k.length - TOPE)).map(x => c.delete(x)));
}
