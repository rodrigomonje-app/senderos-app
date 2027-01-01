importScripts('logica.js');
const APP = 'senderos-app', MAPA = 'senderos-mapa', ZONAS = 'senderos-zonas', TOPE = 3000;
const ARCHIVOS = ['./', 'index.html', 'estilo.css', 'logica.js', 'app.js', 'leaflet.js', 'leaflet.css', 'suncalc.js', 'mapa-zona.js', 'rutas-chile.js', 'lugares-cajon.js', 'cruces-chile.js',
  'maplibre.js', 'maplibre-worker.js', 'maplibre-leaflet.js', 'letras-0-255.pbf', 'letras-256-511.pbf', 'letras-8192-8447.pbf', 'letras-9472-9727.pbf', 'icono.svg', 'manifest.webmanifest'];

self.addEventListener('install', e => e.waitUntil(caches.open(APP).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

let sinRed = 0; // hasta cuándo no vale la pena esperar a internet
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  // 'no-store' es la descarga de una zona: la app la guarda por su cuenta.
  if (e.request.method !== 'GET' || e.request.cache === 'no-store') return;
  // La app: primero internet, para recibir las mejoras; sin señal o con señal muy débil, la copia.
  if (u.origin === location.origin) return e.respondWith((async () => {
    const red = fetch(e.request).then(r => {
      if (r.ok) { const copia = r.clone(); e.waitUntil(caches.open(APP).then(c => c.put(u.origin + u.pathname, copia))); }
      return r;
    });
    const copia = await (await caches.open(APP)).match(u.origin + u.pathname); // solo aquí: buscar entre los mosaicos tarda
    if (!copia) return red;
    const guardada = () => { sinRed = Date.now() + 30000; return copia; };
    let llego = false;
    const nueva = red.then(r => { llego = true; return r; }, guardada);
    if (!navigator.onLine || Date.now() < sinRed) return copia;
    return Promise.race([nueva, new Promise(r => setTimeout(r, 3000)).then(() => llego ? copia : guardada())]);
  })());
  // El mapa: lo ya visto queda guardado y sirve sin señal.
  if (/tile\.openstreetmap|opentopomap|waymarkedtrails/.test(u.hostname) || /\.pbf$|^\/elevation-tiles-prod/.test(u.pathname)) e.respondWith(
    caches.open(MAPA).then(async c => {
      const clave = claveMapa(e.request.url);
      const vieja = await (await caches.open(ZONAS)).match(clave) || await c.match(clave);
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
