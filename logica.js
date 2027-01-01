// Cálculos sin pantalla. Un punto es [lat, lon, altura|null, tiempo_ms|null].
const RAD = Math.PI / 180;

function metros(a, b) {
  const h = Math.sin((b[0] - a[0]) * RAD / 2) ** 2 +
    Math.cos(a[0] * RAD) * Math.cos(b[0] * RAD) * Math.sin((b[1] - a[1]) * RAD / 2) ** 2;
  return 12742000 * Math.asin(Math.min(1, Math.sqrt(h)));
}

function acumuladas(pts) {
  let d = 0;
  return pts.map((p, i) => (d += i ? metros(pts[i - 1], p) : 0));
}

function resumen(pts) {
  const dist = acumuladas(pts).at(-1) || 0;
  // El GPS tiembla en altura: solo cuenta un cambio cuando supera 5 m.
  const alturas = pts.map(p => p[2]).filter(e => e != null);
  let sube = 0, baja = 0, ref = alturas[0];
  for (const e of alturas) {
    if (Math.abs(e - ref) < 5) continue;
    if (e > ref) sube += e - ref; else baja += ref - e;
    ref = e;
  }
  let enMarcha = 0;
  for (let i = 1; i < pts.length; i++) {
    const s = (pts[i][3] - pts[i - 1][3]) / 1000;
    // Por debajo de 0,3 m/s es una detención o una pausa.
    if (pts[i][3] && pts[i - 1][3] && s > 0 && metros(pts[i - 1], pts[i]) / s >= 0.3) enMarcha += s;
  }
  return { dist, sube, baja, enMarcha, conAltura: alturas.length > 1,
    min: alturas.length ? alturas.reduce((a, b) => Math.min(a, b)) : null,
    max: alturas.length ? alturas.reduce((a, b) => Math.max(a, b)) : null,
    estimado: horasEstimadas(dist, sube, baja) * 3600 };
}

// Norma DIN 33466, la de los letreros de montaña: 4 km/h, 300 m/h subiendo, 500 m/h bajando.
function horasEstimadas(dist, sube, baja) {
  const h = dist / 4000, v = sube / 300 + baja / 500;
  return Math.max(h, v) + Math.min(h, v) / 2;
}

// Divide la ruta en tramos iguales con su pendiente, para el perfil y el color de la línea.
function perfil(pts, tramos = 60) {
  const con = pts.filter(p => p[2] != null);
  if (con.length < 2) return [];
  const d = acumuladas(con), total = d.at(-1);
  if (!total) return [];
  // Nunca tramos de menos de 50 m: la pendiente sería puro ruido del GPS.
  const n = Math.max(1, Math.min(tramos, Math.floor(total / 50)));
  let j = 0;
  const marcas = Array.from({ length: n + 1 }, (_, i) => {
    const x = total * i / n;
    while (j < con.length - 2 && d[j + 1] < x) j++;
    const f = d[j + 1] > d[j] ? (x - d[j]) / (d[j + 1] - d[j]) : 0;
    const mezcla = k => con[j][k] + (con[j + 1][k] - con[j][k]) * f;
    return { x, lat: mezcla(0), lon: mezcla(1), ele: mezcla(2), pendiente: 0 };
  });
  for (let i = 1; i <= n; i++) marcas[i].pendiente = (marcas[i].ele - marcas[i - 1].ele) / (total / n) * 100;
  return marcas;
}

function colorPendiente(p) {
  const a = Math.abs(p);
  return a < 8 ? '#2fb45a' : a < 16 ? '#e0b21c' : a < 25 ? '#ee7d22' : '#dc3b3b';
}

// Dónde voy en la ruta. `previo` (metros) desempata en rutas que van y vuelven por el mismo sendero.
function ubicarEnRuta(pts, d, pos, previo = 0) {
  const kx = 111320 * Math.cos(pos[0] * RAD), ky = 110574, tramos = [];
  for (let i = 1; i < pts.length; i++) {
    const ax = (pts[i - 1][1] - pos[1]) * kx, ay = (pts[i - 1][0] - pos[0]) * ky;
    const dx = (pts[i][1] - pts[i - 1][1]) * kx, dy = (pts[i][0] - pts[i - 1][0]) * ky;
    const l2 = dx * dx + dy * dy;
    const f = l2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / l2)) : 0;
    tramos.push({ fuera: Math.hypot(ax + f * dx, ay + f * dy), va: d[i - 1] + f * (d[i] - d[i - 1]) });
  }
  const mejor = tramos.reduce((m, t) => Math.min(m, t.fuera), Infinity);
  return tramos.filter(t => t.fuera <= mejor + 15)
    .reduce((a, b) => Math.abs(b.va - previo) < Math.abs(a.va - previo) ? b : a);
}

// ---------- Guía ----------
const rumbo = (a, b) => (Math.atan2((b[1] - a[1]) * Math.cos(a[0] * RAD), b[0] - a[0]) / RAD + 360) % 360;
const cardinal = g => ['norte', 'noreste', 'este', 'sureste', 'sur', 'suroeste', 'oeste', 'noroeste'][Math.round(g / 45) % 8];
const regreso = s => horasEstimadas(s.dist, s.baja, s.sube) * 3600;

// Kilómetros más un punto por cada 100 m de subida, contando la vuelta si la ruta es solo de ida.
function dificultad(s, idaYVuelta) {
  const e = idaYVuelta ? (2 * s.dist) / 1000 + (s.sube + s.baja) / 100 : s.dist / 1000 + s.sube / 100;
  return e <= 10 ? { nombre: 'Fácil', color: '#1b7f3b' } : e <= 20 ? { nombre: 'Moderada', color: '#a85a00' } : { nombre: 'Exigente', color: '#b3261e' };
}

// Lugares a menos de `cerca` metros de la ruta, en el orden en que aparecen al caminar.
function lugaresEnRuta(pts, lugares, cerca = 200) {
  const d = acumuladas(pts);
  return lugares.map(l => ({ ...l, ...ubicarEnRuta(pts, d, [l.lat, l.lon]) }))
    .filter(l => l.fuera <= cerca).sort((a, b) => a.va - b.va);
}
// ---------- Cruces de senderos ----------
const giroEntre = (a, b) => (b - a + 540) % 360 - 180; // de -180 (izquierda) a 180 (derecha)
function puntoEn(pts, d, x) {
  if (x <= 0) return pts[0];
  const i = d.findIndex(v => v >= x);
  if (i < 1) return pts.at(-1);
  const f = (x - d[i - 1]) / (d[i] - d[i - 1] || 1);
  return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f];
}

// Consulta para Overpass: los caminos que tocan la ruta, con su trazado completo.
function consultaCruces(rutas) {
  const cerca = rutas.map(pts => {
    const paso = Math.ceil(pts.length / 400), linea = pts.filter((_, i) => i % paso === 0 || i === pts.length - 1);
    return `way["highway"~"^(path|track|footway|steps|bridleway|cycleway|unclassified|residential|tertiary)$"]["footway"!~"sidewalk|crossing"](around:35,${linea.map(p => `${p[0]},${p[1]}`).join()});`;
  });
  return `[out:json][timeout:50];(${cerca.join('')});out tags geom;`;
}

// Puntos donde se juntan tres o más caminos junto a alguna de las rutas: [lat, lon, [[rumbo, nombre], ...]].
function nodosDeCruce(vias, rutas, cerca = 20) {
  const nodos = new Map(), clave = p => `${p.lat},${p.lon}`;
  const salidas = vias.filter(v => v.geometry?.length > 1).flatMap(v => v.geometry.map((p, i) => ({ v, p, i })));
  for (const { v, p, i } of salidas) {
    const n = nodos.get(clave(p)) || nodos.set(clave(p), { p, ramas: [] }).get(clave(p));
    for (const s of [-1, 1]) if (v.geometry[i + s]) n.ramas.push([v, i, s]);
  }
  const lineas = rutas.map(pts => ({ pts, d: acumuladas(pts), caja: [0, 1].flatMap(k => [Math.min(...pts.map(p => p[k])) - .001, Math.max(...pts.map(p => p[k])) + .001]) }));
  // El rumbo de cada rama se mira 20 m más allá, para no fiarse de un quiebre chico junto al cruce.
  const mirar = ([v, i, s], yo) => {
    let j = i + s;
    while (v.geometry[j + s] && metros(yo, [v.geometry[j].lat, v.geometry[j].lon]) < 20) j += s;
    return [Math.round(rumbo(yo, [v.geometry[j].lat, v.geometry[j].lon])), v.tags?.name || ''];
  };
  return [...nodos.values()].filter(n => n.ramas.length > 2).map(n => [[n.p.lat, n.p.lon], n.ramas])
    .filter(([yo]) => lineas.some(l => yo[0] > l.caja[0] && yo[0] < l.caja[1] && yo[1] > l.caja[2] && yo[1] < l.caja[3] && ubicarEnRuta(l.pts, l.d, yo).fuera <= cerca))
    .map(([yo, ramas]) => [+yo[0].toFixed(5), +yo[1].toFixed(5), ramas.map(r => mirar(r, yo))]);
}

// Los cruces de una ruta en orden, con hacia dónde seguir en el sentido en que se camina.
// shortcut: si la ruta pasa dos veces por el mismo cruce, avisa solo una; guardar cada pasada si hace falta.
function crucesEnRuta(pts, nodos, cerca = 20) {
  const d = acumuladas(pts), total = d.at(-1), lats = pts.map(p => p[0]), lons = pts.map(p => p[1]);
  const caja = [Math.min(...lats) - .001, Math.max(...lats) + .001, Math.min(...lons) - .001, Math.max(...lons) + .001], lista = [];
  for (const [lat, lon, ramas] of nodos) {
    if (lat < caja[0] || lat > caja[1] || lon < caja[2] || lon > caja[3]) continue;
    const { va, fuera } = ubicarEnRuta(pts, d, [lat, lon]);
    if (fuera > cerca || va < 15 || total - va < 15) continue;
    const aqui = puntoEn(pts, d, va), entra = rumbo(puntoEn(pts, d, va - 25), aqui), sale = rumbo(aqui, puntoEn(pts, d, va + 25));
    const otras = ramas.map(([r, nombre]) => ({ r, nombre }));
    const sacar = hacia => {
      const m = otras.reduce((a, b) => !a || Math.abs(giroEntre(hacia, b.r)) < Math.abs(giroEntre(hacia, a.r)) ? b : a, null);
      return m && Math.abs(giroEntre(hacia, m.r)) < 60 ? otras.splice(otras.indexOf(m), 1)[0] : null;
    };
    const mia = sacar(sale);
    sacar((entra + 180) % 360);
    if (!mia || !otras.length) continue;
    const giro = giroEntre(entra, sale);
    // Si otra rama sale casi en la misma dirección, «derecho» no aclara nada: se dice de qué lado queda la tuya.
    const gemela = otras.map(o => giroEntre(o.r, sale)).filter(g => Math.abs(g) < 60).sort((a, b) => Math.abs(a) - Math.abs(b))[0];
    const lado = Math.abs(giro) >= 35 ? giro : gemela ?? 0;
    lista.push({ va, lat, lon, giro, lado: Math.abs(lado) < 1 ? '' : lado > 0 ? 'derecha' : 'izquierda', suave: Math.abs(giro) < 35, nombre: mia.nombre });
  }
  // Varios cruces casi juntos son uno solo para quien camina: manda el de giro más marcado.
  return lista.sort((a, b) => a.va - b.va).reduce((r, c) => {
    const previo = r.at(-1);
    if (!previo || c.va - previo.va > 25) r.push(c); else if (Math.abs(c.giro) > Math.abs(previo.giro) || (c.lado && !previo.lado)) r[r.length - 1] = c;
    return r;
  }, []);
}
const ordenCruce = c => (!c.lado ? 'Sigue derecho' : c.suave ? `Mantente a la ${c.lado}` : `Toma a la ${c.lado}`) + (c.nombre ? ` por ${c.nombre}` : '');

function leerGpx(texto) {
  const xml = new DOMParser().parseFromString(texto, 'application/xml');
  if (xml.getElementsByTagName('parsererror').length) throw new Error('El archivo no es un GPX válido.');
  const hijos = (n, t) => [...n.getElementsByTagNameNS('*', t)];
  const leer = (n, tag) => hijos(n, tag).map(p => {
    const ele = parseFloat(hijos(p, 'ele')[0]?.textContent), t = Date.parse(hijos(p, 'time')[0]?.textContent);
    return [parseFloat(p.getAttribute('lat')), parseFloat(p.getAttribute('lon')),
      Number.isFinite(ele) ? ele : null, Number.isFinite(t) ? t : null];
  }).filter(p => Math.abs(p[0]) <= 90 && Math.abs(p[1]) <= 180);
  const rutas = [...hijos(xml, 'trk').map(n => [n, 'trkpt']), ...hijos(xml, 'rte').map(n => [n, 'rtept'])]
    .map(([n, tag]) => ({ nombre: hijos(n, 'name')[0]?.textContent.trim() || 'Ruta importada', pts: leer(n, tag) }))
    .filter(r => r.pts.length > 1);
  if (!rutas.length) throw new Error('El GPX no trae ninguna ruta.');
  return rutas;
}

function escribirGpx(ruta) {
  const esc = s => s.replace(/[<>&"']/g, c => `&#${c.charCodeAt(0)};`);
  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="Senderos" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>${esc(ruta.nombre)}</name><trkseg>
${ruta.pts.map(p => `<trkpt lat="${p[0]}" lon="${p[1]}">${p[2] != null ? `<ele>${p[2]}</ele>` : ''}${p[3] ? `<time>${new Date(p[3]).toISOString()}</time>` : ''}</trkpt>`).join('\n')}
</trkseg></trk></gpx>`;
}

// ---------- Mosaicos de las zonas descargadas ----------
const RELIEVE = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';
// OpenFreeMap cambia la fecha de la dirección cada semana: la copia se guarda sin ella.
const claveMapa = url => url.replace(/\/planet\/[^/]+\/(?=\d+\/)/, '/planet/').replace(/\/\/[abc]\.tile/, '//a.tile');

// caja = [sur, oeste, norte, este]
function mosaicosDeZona(caja, plantilla) {
  const x = (lon, n) => Math.floor((lon + 180) / 360 * n);
  const y = (lat, n) => Math.floor((1 - Math.asinh(Math.tan(lat * RAD)) / Math.PI) / 2 * n);
  const lista = [];
  const juntar = (molde, hasta) => {
    for (let z = 0; z <= hasta; z++) {
      const n = 2 ** z;
      for (let i = x(caja[1], n); i <= x(caja[3], n); i++) {
        for (let j = y(caja[2], n); j <= y(caja[0], n); j++) lista.push(molde.replace('{z}', z).replace('{x}', i).replace('{y}', j));
      }
    }
  };
  juntar(plantilla, 14);
  juntar(RELIEVE, 12);
  return lista;
}
