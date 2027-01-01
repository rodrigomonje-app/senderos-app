const $ = id => document.getElementById(id);
function el(tag, props = {}, ...hijos) {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...hijos.filter(h => h != null));
  return n;
}
const TRAZOS = {
  atras: 'M15 5l-7 7 7 7', flecha: 'M9 5l7 7-7 7', cerrar: 'M6 6l12 12M18 6L6 18', listo: 'M5 13l5 5L20 7', mas: 'M12 5v14M5 12h14',
  seguir: 'M8 5l11 7-11 7z', pausa: 'M8 5v14M16 5v14', parar: 'M7 7h10v10H7z', grabar: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  capas: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14', ubicar: 'M20 4L4 11l7 2 2 7z', trazar: 'M6 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4M18 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4M6 8v5a3 3 0 0 0 6 0v-2a3 3 0 0 1 6 0v5',
  brujula: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M15.5 8.5l-2 5-5 2 2-5z', auto: 'M5 16v2M19 16v2M3 16v-4l2-5h14l2 5v4zM3 12h18M7 14h.01M17 14h.01', bajar: 'M12 4v11M7 11l5 5 5-5M5 20h14', compartir: 'M12 15V4M8 7l4-4 4 4M6 11v9h12v-9',
  reloj: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2', sol: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M19 5l-1.4 1.4M6.4 17.6L5 19', info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 11v5M12 8h.01',
  cumbre: 'M3 19L10 6l4 7 2-3 5 9z', agua: 'M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11', casa: 'M4 11l8-7 8 7v9H4zM10 20v-6h4v6', mirador: 'M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5',
  bencina: 'M5 20V5h8v15M4 20h10M5 10h8M13 12h2a2 2 0 0 1 2 2v2a1.5 1.5 0 0 0 3 0V9l-3-3', carabineros: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z', salud: 'M12 6v12M6 12h12M4 4h16v16H4z', compras: 'M4 5h2l2 10h9l2-7H7M9 19h.01M16 19h.01',
  derecho: 'M12 20V4M6 10l6-6 6 6', derecha: 'M6 20v-7a4 4 0 0 1 4-4h9M14 4l5 5-5 5', izquierda: 'M18 20v-7a4 4 0 0 0-4-4H5M10 4L5 9l5 5', voz: 'M4 10v4h4l5 4V6L8 10zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11', mudo: 'M4 10v4h4l5 4V6L8 10zM16 10l5 5M21 10l-5 5',
  alreves: 'M4 9h13l-4-4M20 15H7l4 4', borrar: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', telefono: 'M6 3h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 4 5a2 2 0 0 1 2-2', copiar: 'M9 9h11v11H9zM5 15H4V4h11v1', deshacer: 'M9 5L4 10l5 5M4 10h10a5 5 0 0 1 0 10h-3',
};
const svgIcono = (n, clase = '') => `<svg class="icono ${clase}" viewBox="0 0 24 24" aria-hidden="true"><path d="${TRAZOS[n]}"/></svg>`;
function icono(n, clase) { const t = el('template'); t.innerHTML = svgIcono(n, clase); return t.content.firstChild; }
const boton = (texto, onclick, className = '') => el('button', { type: 'button', textContent: texto, onclick, className });
const redondo = (dibujo, nombre, onclick, clase = '') => el('button', { type: 'button', onclick, className: `redondo ${clase}`, ariaLabel: nombre }, icono(dibujo));
const fila = (...b) => el('div', { className: 'fila' }, ...b);
const cifras = pares => el('div', { className: 'cifras' }, ...pares.map(([v, n]) => el('div', {}, el('span', { textContent: n }), el('b', { textContent: v }))));
const titulo = texto => el('h2', { textContent: texto });
const grupo = (...filas) => el('div', { className: 'grupo' }, ...filas);
// Fila de una lista: con `hacer` es un botón, con `href` un enlace y sin ninguno solo muestra datos.
function item({ dibujo, antes, nombre, sub, valor, hacer, href, accion }) {
  const fuera = href?.startsWith('http');
  return el(hacer ? 'button' : href ? 'a' : 'div', { className: `item ${accion ? 'accion' : ''}`, ...(hacer && { type: 'button', onclick: hacer }), ...(href && { href }), ...(fuera && { target: '_blank', rel: 'noopener' }) },
    antes ?? (dibujo ? icono(dibujo) : null),
    el('div', {}, el('b', { textContent: nombre }), sub ? el('small', {}, ...[sub].flat()) : null),
    valor != null ? el('span', { className: 'valor', textContent: valor }) : null,
    (hacer || fuera) && !accion ? icono('flecha', 'flecha') : null);
}
const cabecera = (nombre, sub, volver, ...acciones) => el('div', { className: 'cab' }, redondo('atras', 'Volver', volver),
  el('div', {}, el('b', { textContent: nombre }), sub ? el('span', {}, ...[sub].flat()) : null), ...(acciones.some(Boolean) ? acciones : [el('i', { style: 'width:44px' })]));
const num = (n, dec = 0) => n.toLocaleString('es-CL', { minimumFractionDigits: dec, maximumFractionDigits: dec });
const km = m => m < 1000 ? `${num(m)} m` : `${num(m / 1000, 1)} km`;
const dura = s => { const m = Math.round(s / 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`; };
const hora = d => isNaN(d) ? '—' : d.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

let tAviso;
function avisar(texto) {
  $('aviso').textContent = texto;
  clearTimeout(tAviso);
  tAviso = setTimeout(() => { $('aviso').textContent = ''; }, 5000);
}

// ---------- Guardado ----------
// shortcut: localStorage admite unos 5 MB (decenas de rutas largas); pasar a IndexedDB si se llena.
function cargar(clave, def) {
  try { return JSON.parse(localStorage.getItem(clave)) ?? def; } catch { return def; }
}
function guardar(clave, valor) {
  try { localStorage.setItem(clave, JSON.stringify(valor)); return true; }
  catch { avisar('No queda espacio para guardar. Exporta y borra alguna ruta.'); return false; }
}
let rutas = cargar('senderos.rutas', []);
function agregarRuta(nombre, pts) {
  const r = { id: Date.now() + Math.random().toString(36).slice(2, 6), nombre, fecha: Date.now(),
    pts: pts.map(p => [+p[0].toFixed(5), +p[1].toFixed(5), p[2] == null ? null : Math.round(p[2]), p[3] ?? null]) };
  if (!guardar('senderos.rutas', [r, ...rutas])) return null;
  rutas = [r, ...rutas];
  return r;
}

// ---------- Panel deslizable ----------
const esEscritorio = matchMedia('(min-width: 800px)');
const ALTOS = ['chico', 'medio', 'grande'];
let alto = 'medio';
const altoDe = a => a === 'chico' ? 92 : a === 'grande' ? innerHeight - 64 : innerHeight * .48;
function ponerAlto(a) {
  alto = a;
  ALTOS.forEach(x => document.body.classList.toggle(x, x === a));
  document.body.style.removeProperty('--panel');
  $('vista').inert = a === 'chico' && !esEscritorio.matches;
}
{
  let desde = null, movido = false;
  const t = $('tirador');
  t.onpointerdown = e => { movido = false; if (!esEscritorio.matches && e.isPrimary) desde = { y: e.clientY, h: $('panel').offsetHeight }; };
  // En la ventana: un arrastre rápido se sale del borde antes del primer aviso.
  addEventListener('pointermove', e => {
    if (!desde || (!movido && Math.abs(e.clientY - desde.y) < 8)) return;
    if (!movido) { movido = true; document.body.classList.add('arrastrando'); }
    document.body.style.setProperty('--panel', `${Math.max(92, Math.min(innerHeight - 64, desde.h + desde.y - e.clientY))}px`);
  });
  const soltar = () => {
    if (desde && movido) {
      const h = $('panel').offsetHeight;
      document.body.classList.remove('arrastrando');
      ponerAlto(ALTOS.reduce((a, b) => Math.abs(altoDe(b) - h) < Math.abs(altoDe(a) - h) ? b : a));
    }
    desde = null;
  };
  addEventListener('pointerup', soltar);
  addEventListener('pointercancel', soltar);
  // El clic que llega al soltar un arrastre no debe apretar nada.
  t.addEventListener('click', e => { if (movido) { e.stopPropagation(); e.preventDefault(); movido = false; } }, true);
  $('asa').onclick = () => ponerAlto(alto === 'medio' ? 'grande' : 'medio');
}

// ---------- Mapa ----------
const mapa = L.map('mapa', { zoomControl: false });
{ const [lat, lon, z] = cargar('senderos.vista', [-33.69, -70.2, 10]); mapa.setView([lat, lon], z); }
mapa.on('moveend', () => { const c = mapa.getCenter(); guardar('senderos.vista', [c.lat, c.lng, mapa.getZoom()]); });
// Lo que el panel tapa del mapa: por la izquierda en el computador, por abajo en el teléfono.
const tapado = () => esEscritorio.matches ? { izq: 396, abajo: 0 } : { izq: 0, abajo: Math.min(altoDe(alto), innerHeight * .5) + 8 };
function encuadrar(limites, maxZoom = 16) {
  const t = tapado();
  mapa.fitBounds(limites, { paddingTopLeft: [t.izq + 40, 70], paddingBottomRight: [40, t.abajo + 30], maxZoom, animate: false }); // animado, Leaflet ignoraría el centrado que llegue en medio
}
function centrarEn(p, z = mapa.getZoom()) {
  const t = tapado();
  mapa.setView(mapa.unproject(mapa.project(p, z).add([-t.izq / 2, t.abajo / 2]), z), z);
}
const osm = '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
const bases = [
  ['Topográfico', L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', { maxZoom: 19, maxNativeZoom: 17, crossOrigin: true, attribution: `${osm}, SRTM | © <a href="https://opentopomap.org">OpenTopoMap</a> (CC-BY-SA)` })],
  ['Calles', L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, crossOrigin: true, attribution: osm })],
];
const capaSenderos = L.tileLayer('https://tile.waymarkedtrails.org/hiking/{z}/{x}/{y}.png', { maxZoom: 19, maxNativeZoom: 18, crossOrigin: true, attribution: '<a href="https://hiking.waymarkedtrails.org">Waymarked Trails</a>' });
if (cargar('senderos.senalizados', true)) capaSenderos.addTo(mapa);
// Mapa de las zonas descargadas. Su biblioteca pesa 1,4 MB, así que se carga solo al usarla.
async function plantillaZona() {
  try { const t = (await pedir('https://tiles.openfreemap.org/planet', 4000)).tiles[0]; guardar('senderos.plantilla', t); return t; }
  catch { return cargar('senderos.plantilla', null); }
}
let listoGl = null;
const capaZona = L.layerGroup();
function cargarGl() {
  const script = src => new Promise((si, no) => document.head.append(el('script', { src, onload: si, onerror: no })));
  return listoGl ??= (async () => {
    await script('maplibre.js');
    maplibregl.setWorkerUrl('maplibre-worker.js');
    await script('maplibre-leaflet.js');
    const plantilla = await plantillaZona();
    if (!plantilla) throw new Error();
    L.maplibreGL({ style: estiloZona(plantilla) }).addTo(capaZona);
  })().catch(() => { listoGl = null; avisar('No se pudo abrir este mapa. Conéctate una vez para prepararlo.'); });
}
bases.push(['Sin señal', capaZona]);
let base = 0;
function ponerBase(i) {
  bases[base][1].remove();
  base = i;
  bases[i][1].addTo(mapa);
  if (bases[i][1] === capaZona) cargarGl();
}
ponerBase(0);
const dibujo = L.layerGroup().addTo(mapa);
const marcador = L.circleMarker([0, 0], { radius: 7, color: '#fff', weight: 3, fillColor: '#16211a', fillOpacity: 1 });
function dibujarRuta(pts, acercar) {
  dibujo.clearLayers();
  marcador.remove();
  if (pts.length < 2) return;
  const linea = L.polyline(pts.map(p => [p[0], p[1]]), { color: '#fff', weight: 9, opacity: .9 }).addTo(dibujo);
  const tramos = perfil(pts);
  if (tramos.length) {
    // Cada tramo se dibuja con sus puntos reales, para no recortar las curvas.
    const d = acumuladas(pts);
    let j = 0;
    for (let i = 1; i < tramos.length; i++) {
      const t = [[tramos[i - 1].lat, tramos[i - 1].lon]];
      for (; j < pts.length && d[j] <= tramos[i].x; j++) if (d[j] > tramos[i - 1].x) t.push([pts[j][0], pts[j][1]]);
      L.polyline([...t, [tramos[i].lat, tramos[i].lon]], { color: colorPendiente(tramos[i].pendiente), weight: 5 }).addTo(dibujo);
    }
  } else L.polyline(linea.getLatLngs(), { color: '#1b7f3b', weight: 5 }).addTo(dibujo);
  if (acercar) encuadrar(linea.getBounds());
}

// Rutas de la pestaña abierta, para elegirlas también tocando el mapa.
const capaInicio = L.layerGroup(), capaLugares = L.layerGroup().addTo(mapa);
const nivelDe = r => dificultad(resumen(r.pts), !!r.zona);
function pintarMapa(acercar) {
  vista === 'planificar' ? puntosPlan.addTo(mapa) : puntosPlan.remove();
  capaLugares.clearLayers();
  capaInicio.clearLayers();
  if (vista === 'planificar') return dibujarRuta(planPts());
  const pts = abierta?.pts ?? sigo?.pts;
  if (pts) {
    for (const l of lugaresEnRuta(pts, PASOS)) {
      L.marker([l.lat, l.lon], { title: l.nombre, icon: L.divIcon({ className: 'lugar', iconSize: [24, 24], html: svgIcono(TIPOS[l.tipo][1]) }) })
        .bindTooltip(el('span', { textContent: l.nombre })).addTo(capaLugares);
    }
    dibujarRuta(pts, acercar);
    for (const x of cruces(pts)) L.circleMarker([x.lat, x.lon], { radius: 5, color: '#174f86', weight: 3, fillColor: '#fff', fillOpacity: 1 }).bindTooltip(el('span', { textContent: 'Cruce' })).addTo(dibujo);
    return;
  }
  dibujarRuta([]);
  const todas = L.latLngBounds([]);
  for (const r of rutasDe(pestana)) {
    const linea = r.pts.map(p => [p[0], p[1]]), abrirla = () => abrir(r);
    L.polyline(linea, { color: '#fff', weight: 8 }).addTo(capaInicio).on('click', abrirla);
    L.polyline(linea, { color: nivelDe(r).color, weight: 4 }).addTo(capaInicio).on('click', abrirla);
    L.circleMarker(linea[0], { radius: 7, color: '#fff', weight: 2, fillColor: nivelDe(r).color, fillOpacity: 1 }).bindTooltip(el('span', { textContent: r.nombre })).addTo(capaInicio).on('click', abrirla);
    todas.extend(linea);
  }
  capaInicio.addTo(mapa);
  if (acercar && todas.isValid()) encuadrar(todas);
}
function miniatura(r) {
  const paso = Math.ceil(r.pts.length / 50), k = Math.cos(r.pts[0][0] * RAD), p = r.pts.filter((_, i) => i % paso === 0 || i === r.pts.length - 1).map(q => [q[1] * k, -q[0]]);
  const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0, e = 22 / (Math.max(w, h) || 1);
  const q = p.map(([x, y]) => [(19 + (x - x0 - w / 2) * e).toFixed(1), (19 + (y - y0 - h / 2) * e).toFixed(1)]), t = el('template');
  t.innerHTML = `<svg class="mini" viewBox="0 0 38 38" aria-hidden="true" style="background:${nivelDe(r).color}"><polyline points="${q.join(' ')}"/><circle cx="${q[0][0]}" cy="${q[0][1]}" r="2.6" fill="#fff"/></svg>`;
  return t.content.firstChild;
}

function dibujarPerfil(pts) {
  const t = perfil(pts);
  if (!t.length) return el('p', { className: 'suave', textContent: 'Esta ruta no trae alturas.' });
  const total = t.at(-1).x, eles = t.map(m => m.ele), min = Math.min(...eles), max = Math.max(...eles), alto = Math.max(max - min, 40), s = resumen(pts);
  const X = m => m.x / total * 600, Y = m => 108 - (m.ele - min) / alto * 96;
  const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
  const poner = (tag, attrs) => { const n = document.createElementNS(ns, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); svg.append(n); };
  for (const [k, v] of Object.entries({ viewBox: '0 0 600 120', preserveAspectRatio: 'none', class: 'perfil', role: 'img', 'aria-label': `Perfil de altura, de ${num(min)} a ${num(max)} metros` })) svg.setAttribute(k, v);
  for (let i = 1; i < t.length; i++) {
    const a = t[i - 1], b = t[i], color = colorPendiente(b.pendiente);
    poner('polygon', { points: `${X(a)},120 ${X(a)},${Y(a)} ${X(b) + .6},${Y(b)} ${X(b) + .6},120`, fill: color, 'fill-opacity': .4 });
    poner('line', { x1: X(a), y1: Y(a), x2: X(b), y2: Y(b), stroke: color, 'stroke-width': 3.5, 'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke' });
  }
  const lee = el('span', {}, el('b', { textContent: `${num(max)} m` }), ' altura máxima');
  svg.onpointermove = svg.onpointerdown = e => {
    const c = svg.getBoundingClientRect();
    const m = t[Math.max(0, Math.min(t.length - 1, Math.round((e.clientX - c.left) / c.width * (t.length - 1))))];
    marcador.setLatLng([m.lat, m.lon]).addTo(mapa);
    lee.replaceChildren(el('b', { textContent: `${num(m.ele)} m` }), ` a ${km(m.x)} · pendiente ${num(m.pendiente)} %`);
  };
  return el('div', {}, el('div', { className: 'lectura' }, lee, el('span', { textContent: `↑ ${num(s.sube)} m  ↓ ${num(s.baja)} m` })), svg,
    el('div', { className: 'eje' }, el('span', { textContent: '0 km' }), el('span', { textContent: km(total / 2) }), el('span', { textContent: km(total) })),
    el('p', { className: 'nota', textContent: 'Verde suave, amarillo medio, naranjo fuerte, rojo muy empinado.' }));
}

// ---------- GPS ----------
let pos = null, precision = null, vigia = null, camara = false, acercarYo = false;
mapa.createPane('yo').style.zIndex = 450; // sobre la línea de la ruta
const yo = L.circleMarker([0, 0], { pane: 'yo', radius: 8, color: '#fff', weight: 3, fillColor: '#2374e1', fillOpacity: 1 });
const margen = L.circle([0, 0], { radius: 0, weight: 0, fillColor: '#2374e1', fillOpacity: .15, interactive: false });
function encenderGps() {
  if (vigia != null) return;
  if (!navigator.geolocation) return avisar('Este equipo no entrega ubicación.');
  vigia = navigator.geolocation.watchPosition(alMoverse, e => {
    if (e.code !== 1) return avisar('Buscando señal de GPS…');
    navigator.geolocation.clearWatch(vigia);
    vigia = null;
    ponerCamara(false);
    avisar('Sin permiso de ubicación. Actívalo en los ajustes del navegador.');
  }, { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 });
}
// Con la cámara puesta, el mapa te acompaña hasta que lo muevas con el dedo.
function ponerCamara(si) {
  camara = acercarYo = si;
  $('ubicar').setAttribute('aria-pressed', si);
  if (si && pos) mirarme();
}
function mirarme() {
  centrarEn(pos.slice(0, 2), acercarYo ? Math.max(mapa.getZoom(), 15) : undefined);
  acercarYo = false;
}
mapa.on('dragstart', () => ponerCamara(false));
function alMoverse({ coords: c, timestamp }) {
  pos = [c.latitude, c.longitude, c.altitude, timestamp];
  precision = c.accuracy;
  yo.setLatLng(pos.slice(0, 2)).addTo(mapa);
  margen.setLatLng(pos.slice(0, 2)).setRadius(c.accuracy).addTo(mapa);
  if (grab && !grab.pausa && c.accuracy <= 40 && (!grab.pts.length || metros(grab.pts.at(-1), pos) >= 5)) {
    grab.pts.push(pos);
    guardar('senderos.grabando', grab);
    trazo.addLatLng(pos.slice(0, 2));
  }
  if (grab && vista === 'grabar') pintar();
  if (sigo) actualizarSeguir();
  if (camara) mirarme();
  if (vista === 'terreno' && !terrenoListo) pintar();
}
$('ubicar').onclick = () => { ponerCamara(true); encenderGps(); };
// La pantalla debe seguir encendida: con ella apagada el navegador corta el GPS.
let bloqueo = null;
async function pantallaEncendida() {
  const hace_falta = (grab && !grab.pausa) || sigo;
  if (hace_falta && document.visibilityState === 'visible' && (!bloqueo || bloqueo.released)) {
    try { bloqueo = await navigator.wakeLock.request('screen'); } catch { /* sin soporte o batería baja */ }
  } else if (!hace_falta && bloqueo) { bloqueo.release(); bloqueo = null; }
}
document.addEventListener('visibilitychange', pantallaEncendida);

// ---------- Grabar ----------
let grab = cargar('senderos.grabando', null);
const trazo = L.polyline([], { color: '#dc3b3b', weight: 5, dashArray: '8 7' }).addTo(mapa);
function grabar(nuevo) {
  grab = nuevo;
  if (grab) guardar('senderos.grabando', grab); else localStorage.removeItem('senderos.grabando');
  trazo.setLatLngs(grab ? grab.pts.map(p => p.slice(0, 2)) : []);
  if (grab && !grab.pausa) encenderGps();
  pantallaEncendida();
  pintar();
}
function terminarGrabacion() {
  if (grab.pts.length < 2) return grabar(null);
  const nombre = prompt('Nombre de la caminata', `Caminata del ${new Date().toLocaleDateString('es-CL')}`);
  if (nombre == null) return;
  const r = agregarRuta(nombre.trim() || 'Caminata', grab.pts);
  if (!r) return;
  if (sigo) seguir(null);
  pestana = 'Mis rutas';
  grabar(null);
  abrir(r);
}
function vistaGrabar() {
  const casa = () => ir('rutas');
  if (!grab) return [
    cabecera('Grabar una caminata', '', casa, redondo('grabar', 'Empezar a grabar', () => { ponerCamara(true); grabar({ pts: [], pausa: false }); }, 'parar')),
    el('p', { textContent: 'Toca el botón rojo para guardar tu recorrido, distancia y desnivel. Si el navegador se cierra, lo caminado no se pierde.' }),
    el('p', { className: 'suave', textContent: 'Deja la pantalla encendida: con ella apagada el navegador deja de recibir el GPS.' }),
  ];
  const s = resumen(grab.pts), hay = grab.pts.length > 1;
  return [
    cabecera('', [el('i', { className: 'punto', style: grab.pausa ? 'background:var(--suave)' : '' }), grab.pausa ? 'En pausa' : hay ? 'Grabando' : 'Buscando GPS…', ` · ${km(s.dist)}`], casa,
      redondo(grab.pausa ? 'seguir' : 'pausa', grab.pausa ? 'Continuar' : 'Pausar', () => grabar({ ...grab, pausa: !grab.pausa })),
      redondo('parar', 'Terminar', terminarGrabacion, 'parar')),
    cifras([[km(s.dist), 'Distancia'], [dura(s.enMarcha), 'En marcha'], [`${num(s.sube)} m`, 'Subida']]),
    grupo(
      item({ nombre: 'Velocidad media', valor: s.enMarcha ? `${num(s.dist / s.enMarcha * 3.6, 1)} km/h` : '—' }),
      item({ nombre: 'Altura máxima', valor: s.max != null ? `${num(s.max)} m` : '—' }),
      item({ nombre: 'Precisión del GPS', valor: precision == null ? 'Buscando…' : precision > 40 ? 'Señal débil' : `±${num(precision)} m` }),
      hay ? item({ dibujo: 'deshacer', nombre: 'Volver por donde vine', accion: true, hacer: () => seguir('Volver al inicio', [...grab.pts].reverse()) }) : null),
  ];
}

// ---------- Guía: seguir una ruta ----------
let sigo = null, voz = cargar('senderos.voz', true);
function decir(texto) {
  if (!voz || !window.speechSynthesis) return;
  speechSynthesis.cancel();
  speechSynthesis.speak(Object.assign(new SpeechSynthesisUtterance(texto), { lang: 'es-CL' }));
}
const AVISO_CRUCE = 60; // metros antes del cruce: unos 50 segundos caminando
const cruces = pts => crucesEnRuta(pts, [...CRUCES, ...rutas.flatMap(r => r.cruces || [])]);
// Las rutas incluidas traen sus cruces; las tuyas se consultan una vez, con conexión, y quedan guardadas.
const buscando = new Set();
async function prepararCruces(r) {
  if (r.zona || r.cruces || buscando.has(r)) return;
  buscando.add(r);
  try {
    const q = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', body: new URLSearchParams({ data: consultaCruces([r.pts]) }), signal: AbortSignal.timeout(60000) });
    if (!q.ok) throw new Error(q.status);
    const nodos = nodosDeCruce((await q.json()).elements, [r.pts]);
    r.cruces = nodos;
    guardar('senderos.rutas', rutas);
    if (sigo) sigo.cruces = cruces(sigo.pts);
  } catch { /* sin conexión: se intenta de nuevo al abrir la ruta */ }
  buscando.delete(r);
  if (abierta === r && vista === 'rutas') pintar();
}
// `vuelta`: hay que regresar por el mismo sendero, y ese tiempo cuenta para no quedar de noche.
function seguir(nombre, pts, vuelta = false) {
  sigo = nombre == null ? null : { nombre, pts, vuelta, d: acumuladas(pts), lugares: lugaresEnRuta(pts, PASOS), cruces: cruces(pts), va: 0, fuera: false, entro: false };
  if (sigo) { guardar('senderos.sigo', { nombre, pts, vuelta }); encenderGps(); ponerAlto('chico'); decir('Guía activada'); } else localStorage.removeItem('senderos.sigo');
  pantallaEncendida();
  pintar();
  pintarMapa(!!sigo);
  actualizarSeguir();
}
const comoLlegar = p => `https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=${p[0]},${p[1]}`;
function actualizarSeguir() {
  const caja = $('guia');
  caja.hidden = !sigo;
  $('clima').hidden = !!sigo || !$('clima').textContent;
  if (!sigo) return;
  const mostrar = (texto, lineas = [], extra = []) => caja.replaceChildren(
    el('div', { className: 'alto' }, el('div', {}, el('b', { textContent: texto }), ...lineas.filter(Boolean).map(l => typeof l === 'string' ? el('p', { textContent: l }) : l)),
      redondo(voz ? 'voz' : 'mudo', voz ? 'Silenciar la voz' : 'Activar la voz', () => { voz = !voz; guardar('senderos.voz', voz); voz ? decir('Voz activada') : speechSynthesis?.cancel(); actualizarSeguir(); }), redondo('cerrar', 'Dejar de seguir', () => seguir(null))), ...extra);
  caja.className = '';
  if (!pos) return mostrar('Buscando tu ubicación…', [sigo.nombre]);
  const u = ubicarEnRuta(sigo.pts, sigo.d, pos, sigo.va), total = sigo.d.at(-1), cerca = u.fuera <= 50;
  if (!sigo.entro && cerca) { sigo.entro = true; ponerCamara(true); }
  if (!sigo.entro) {
    const a = metros(pos, sigo.pts[0]);
    return mostrar(`El inicio está a ${km(a)}`, [`Hacia el ${cardinal(rumbo(pos, sigo.pts[0]))} · ${sigo.nombre}`],
      a > 1000 ? [fila(el('a', { className: 'boton', href: comoLlegar(sigo.pts[0]), target: '_blank', rel: 'noopener', textContent: 'Cómo llegar en auto' }))] : []);
  }
  if (!cerca && !sigo.fuera) { navigator.vibrate?.([300, 150, 300]); decir('Te saliste de la ruta'); }
  sigo.fuera = !cerca;
  if (!cerca) {
    caja.className = 'fuera';
    const i = sigo.d.findIndex(x => x >= u.va);
    return mostrar('Te saliste de la ruta', [`Está a ${km(u.fuera)}, hacia el ${cardinal(rumbo(pos, sigo.pts[i]))}`]);
  }
  sigo.va = u.va;
  const falta = total - sigo.va, avance = el('progress', { max: total, value: sigo.va, ariaLabel: 'Avance en la ruta' });
  if (falta < 30 && !sigo.llego) { sigo.llego = true; decir('Llegaste'); }
  if (falta < 30) return mostrar('Llegaste', [sigo.nombre], [avance, sigo.vuelta ? fila(boton('Empezar la vuelta', () => seguir(`Vuelta de ${sigo.nombre}`, [...sigo.pts].reverse()))) : null].filter(Boolean));
  const resto = resumen([pos, ...sigo.pts.filter((_, i) => sigo.d[i] > sigo.va)].map((p, i) => i ? p : [p[0], p[1], null, null]));
  const proximo = sigo.lugares.find(l => l.va > sigo.va + 20);
  const cruce = sigo.cruces.find(x => x.va > sigo.va - 5), aCruce = cruce && Math.max(0, cruce.va - sigo.va);
  if (cruce && aCruce <= AVISO_CRUCE && !cruce.avisado) {
    cruce.avisado = true;
    navigator.vibrate?.([200, 100, 200]);
    decir(`${aCruce < 15 ? 'Ahora' : `En ${Math.round(aCruce / 10) * 10} metros`}, ${ordenCruce(cruce)}`);
  }
  const ocaso = SunCalc.getTimes(new Date(), pos[0], pos[1]).sunset, luz = (ocaso - Date.now()) / 1000;
  const necesita = resto.estimado + (sigo.vuelta ? regreso(resumen(sigo.pts)) : 0);
  const cerquita = cruce && aCruce <= AVISO_CRUCE;
  mostrar(cerquita ? ordenCruce(cruce) : `Faltan ${km(falta)}`, [
    cerquita ? `${aCruce < 15 ? 'Aquí' : `En ${num(aCruce)} m`} · faltan ${km(falta)}` : cruce && `Cruce en ${km(aCruce)}: ${ordenCruce(cruce).toLowerCase().split(' por ')[0]}`,
    cerquita ? null : `${dura(resto.estimado)}${resto.sube > 10 ? ` · sube ${num(resto.sube)} m` : ''}`,
    proximo && `Próximo: ${proximo.nombre}, a ${km(proximo.va - sigo.va)}`,
    luz > 0 && necesita > luz && el('p', { className: 'luz', textContent: `Oscurece a las ${hora(ocaso)}: ${sigo.vuelta ? 'no alcanzas a ir y volver con luz.' : 'no alcanzas a llegar con luz.'}` }),
  ], [avance]);
  if (cerquita) { caja.className = 'cruce'; caja.firstChild.prepend(icono(cruce.lado || 'derecho', 'giro')); }
}

// ---------- Rutas ----------
const CAJON = 'Cajón del Maipo', TIPOS = {
  cumbre: ['Cumbre', 'cumbre'], glaciar: ['Glaciar', 'cumbre'], agua: ['Laguna o embalse', 'agua'], cascada: ['Cascada', 'agua'], terma: ['Termas', 'agua'],
  refugio: ['Refugio', 'casa'], campamento: ['Campamento', 'casa'], mirador: ['Mirador', 'mirador'],
  bencina: ['Bencina', 'bencina'], carabineros: ['Carabineros', 'carabineros'], salud: ['Salud', 'salud'], compras: ['Almacén', 'compras'],
};
const SERVICIOS = ['bencina', 'carabineros', 'salud', 'compras'];
const PASOS = LUGARES.filter(l => !SERVICIOS.includes(l.tipo));
let abierta = null, pestana = CAJON, filtro = '';
const esfuerzo = r => { const s = resumen(r.pts); return s.dist / 500 + (s.sube + s.baja) / 100; };
const catalogo = [...CATALOGO].sort((a, b) => esfuerzo(a) - esfuerzo(b));
const rutasDe = p => p === 'Mis rutas' ? rutas : catalogo.filter(r => (r.zona === CAJON) === (p === CAJON));
function abrir(r) {
  abierta = r;
  if (r) prepararCruces(r);
  vista = 'rutas';
  ponerAlto('medio');
  pintar();
  $('vista').scrollTop = 0;
  pintarMapa(!!r);
  const c = r?.pts[0] ?? [-33.64, -70.35];
  climaMapa(c[0], c[1]);
}function exportar(r) {
  const a = el('a', { href: URL.createObjectURL(new Blob([escribirGpx(r)], { type: 'application/gpx+xml' })), download: `${r.nombre.replace(/[\\/:*?"<>|]/g, '-')}.gpx` });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
$('archivo').onchange = async e => {
  let ultima = null;
  for (const f of e.target.files) {
    try { for (const r of leerGpx(await f.text())) ultima = agregarRuta(r.nombre, r.pts) || ultima; }
    catch (err) { avisar(`${f.name}: ${err.message}`); }
  }
  e.target.value = '';
  if (ultima) { pestana = 'Mis rutas'; abrir(ultima); }
};
const contiene = (caja, pts) => pts.every(p => p[0] >= caja[0] && p[0] <= caja[2] && p[1] >= caja[1] && p[1] <= caja[3]);
const tieneMapa = pts => zonas.some(z => contiene(z.caja, pts));
const cajaDe = (pts, borde) => [Math.min(...pts.map(p => p[0])) - borde, Math.min(...pts.map(p => p[1])) - borde, Math.max(...pts.map(p => p[0])) + borde, Math.max(...pts.map(p => p[1])) + borde];
function filaRuta(r) {
  const s = resumen(r.pts), n = nivelDe(r);
  return item({ antes: miniatura(r), nombre: r.nombre, hacer: () => abrir(r),
    sub: [s.conAltura ? el('i', { className: 'nivel', style: `background:${n.color};font-style:normal`, textContent: n.nombre }) : null,
      [km(s.dist), s.conAltura && `sube ${num(s.sube)} m`, r.fecha && new Date(r.fecha).toLocaleDateString('es-CL')].filter(Boolean).join(' · ')].filter(Boolean) });
}
function vistaRutas() { return abierta ? vistaRuta(abierta) : vistaInicio(); }
const simple = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function vistaInicio() {
  const campo = el('input', { type: 'search', placeholder: 'Buscar ruta o lugar', ariaLabel: 'Buscar ruta o lugar', value: filtro, enterKeyHint: 'search' });
  const listar = () => $('lista').replaceChildren(...contenidoInicio().filter(Boolean));
  campo.oninput = () => { filtro = campo.value.trim(); listar(); };
  campo.onfocus = () => { if (!esEscritorio.matches) ponerAlto('grande'); };
  return [
    el('form', { className: 'cab', onsubmit: e => { e.preventDefault(); campo.blur(); if (filtro) buscarLugar(filtro); } }, campo, redondo('brujula', 'Brújula, sol y emergencias', () => ir('terreno'))),
    el('div', { id: 'lista' }, ...contenidoInicio().filter(Boolean)),
  ];
}
function contenidoInicio() {
  if (filtro) {
    const hay = [...rutas, ...catalogo].filter(r => simple(r.nombre).includes(simple(filtro)));
    const sitios = LUGARES.filter(l => simple(l.nombre).includes(simple(filtro))).slice(0, 8);
    return [hay.length || sitios.length ? grupo(...hay.map(filaRuta), ...sitios.map(filaLugar)) : null,
      el('div', { style: 'height:12px' }), grupo(item({ dibujo: 'mirador', nombre: `Buscar «${filtro}» en el mapa`, accion: true, hacer: () => buscarLugar(filtro) }))];
  }
  const pestanas = el('div', { className: 'segmento', role: 'group', ariaLabel: 'Rutas' }, ...[CAJON, 'Santiago', 'Mis rutas'].map(p => {
    const b = boton(p === CAJON ? 'Cajón' : p, () => { pestana = p; pintar(); pintarMapa(true); });
    b.setAttribute('aria-pressed', p === pestana);
    return b;
  }));
  const grabando = grab ? grupo(item({ antes: el('i', { className: 'punto' }), nombre: grab.pausa ? 'Caminata en pausa' : 'Grabando tu caminata', sub: km(resumen(grab.pts).dist), hacer: () => ir('grabar') })) : null;
  const de = rutasDe(pestana);
  if (pestana === 'Mis rutas') return [pestanas, grabando,
    de.length ? grupo(...de.map(filaRuta)) : el('p', { textContent: 'Aquí quedan las rutas que dibujes, grabes o importes.' }),
    el('div', { style: 'height:12px' }),
    grupo(item({ dibujo: 'trazar', nombre: 'Dibujar una ruta', accion: true, hacer: () => ir('planificar') }), item({ dibujo: 'bajar', nombre: 'Importar archivo GPX', accion: true, hacer: () => $('archivo').click() }))];
  if (pestana !== CAJON) return [pestanas, grabando, ...[...new Set(de.map(r => r.zona))].flatMap(z => [titulo(z), grupo(...de.filter(r => r.zona === z).map(filaRuta))]), notaDatos()];
  const pts = de.flatMap(r => r.pts), ultima = LUGARES.filter(l => l.tipo === 'bencina').at(-1);
  return [pestanas, grabando,
    bajando ? avanceZona() : tieneMapa(pts) ? grupo(item({ dibujo: 'listo', nombre: 'Mapa del valle guardado', sub: 'La guía funciona sin señal.' }))
      : grupo(item({ dibujo: 'bajar', nombre: 'Descargar el mapa de todo el valle', sub: 'Hazlo con internet: arriba casi no hay señal.', accion: true, hacer: () => bajarZona(cajaDe(pts, .02), CAJON) })),
    titulo('Rutas, de menor a mayor esfuerzo'), grupo(...de.map(filaRuta)),
    titulo('En el camino'), grupo(...LUGARES.filter(l => SERVICIOS.includes(l.tipo)).map(l => filaLugar(l, l === ultima ? 'Última bencina del mapa al subir' : ''))),
    notaDatos()];
}
const notaDatos = () => el('p', { className: 'nota', textContent: 'Rutas y lugares de OpenStreetMap. Confirma accesos, horarios y estado del camino antes de salir.' });
function filaLugar(l, extra) {
  return item({ dibujo: TIPOS[l.tipo][1], nombre: l.nombre, sub: typeof extra === 'string' && extra || TIPOS[l.tipo][0], hacer: () => {
    if (alto === 'grande') ponerAlto('medio');
    ponerCamara(false);
    centrarEn([l.lat, l.lon], Math.max(mapa.getZoom(), 15));
    marcador.setLatLng([l.lat, l.lon]).addTo(mapa);
  } });
}
function vistaRuta(r) {
  const s = resumen(r.pts), n = nivelDe(r), ini = r.pts[0], total = s.estimado + regreso(s), siguiendo = sigo && sigo.pts === r.pts;
  const sol = SunCalc.getTimes(new Date(), ini[0], ini[1]), limite = new Date(sol.sunset - (total + 3600) * 1000), mapaListo = tieneMapa(r.pts);
  const lugares = lugaresEnRuta(r.pts, PASOS), clima = el('div', {}, el('p', { className: 'suave', textContent: 'Cargando el clima…' }));
  const bajar = () => bajarZona(cajaDe(r.pts, .02), r.nombre);
  if (r.zona) verClima(clima, ini[0], ini[1]);
  return [
    cabecera(r.nombre, r.zona ? `${n.nombre} · ${r.zona}` : new Date(r.fecha).toLocaleDateString('es-CL'), () => abrir(null),
      siguiendo ? redondo('parar', 'Dejar de seguir', () => seguir(null), 'parar') : redondo('seguir', 'Seguir esta ruta', () => seguir(r.nombre, r.pts, !!r.zona), 'principal')),
    dibujarPerfil(r.pts),
    cifras([[km(s.dist), r.zona ? 'Solo ida' : 'Distancia'], r.zona ? [dura(total), 'Ida y vuelta'] : s.enMarcha ? [dura(s.enMarcha), 'En marcha'] : [dura(s.estimado), 'Tiempo'], ...(s.conAltura ? [[`${num(s.sube)} m`, 'Subida']] : [])]),
    el('div', { className: 'acciones' },
      el('a', { href: comoLlegar(ini), target: '_blank', rel: 'noopener' }, icono('auto'), 'Cómo llegar'),
      el('button', { type: 'button', onclick: bajar, disabled: !!bajando || mapaListo }, icono(mapaListo ? 'listo' : 'bajar'), mapaListo ? 'Mapa listo' : 'Bajar mapa'),
      el('button', { type: 'button', onclick: () => exportar(r) }, icono('compartir'), 'GPX')),
    bajando ? avanceZona() : null,
    ...(r.zona ? [titulo('Antes de salir'), grupo(
      item({ dibujo: mapaListo ? 'listo' : 'bajar', nombre: mapaListo ? 'Mapa sin señal guardado' : 'Falta bajar el mapa', sub: mapaListo ? '' : 'Sin él, arriba no verás el mapa.' }),
      limite > sol.sunrise ? item({ dibujo: 'reloj', nombre: `Hoy, empieza antes de las ${hora(limite)}`, sub: `Así vuelves con una hora de luz. El sol se pone a las ${hora(sol.sunset)}.` })
        : item({ dibujo: 'reloj', nombre: 'No alcanza con la luz de un día', sub: 'Divídela en dos días o elige una más corta.' }),
      item({ dibujo: 'info', nombre: 'Acceso', sub: r.nota || 'Revisa que el camino y el sendero estén abiertos.' })),
      titulo('Clima en el inicio'), clima] : []),
    ...(lugares.length ? [titulo('Lugares en la ruta'), grupo(...lugares.map(l => filaLugar(l, `${TIPOS[l.tipo][0]} · a ${km(l.va)} del inicio`)))] : []),
    titulo('Más'), grupo(
      s.conAltura ? item({ nombre: 'Altura máxima', valor: `${num(s.max)} m` }) : null,
      r.zona ? item({ nombre: 'Tiempo solo de ida', valor: dura(s.estimado) }) : null,
      item({ nombre: 'Cruces con aviso', valor: buscando.has(r) ? 'Buscando…' : r.zona || r.cruces ? num(cruces(r.pts).length) : 'Sin preparar', sub: r.zona || r.cruces || buscando.has(r) ? '' : 'Abre la ruta con conexión para prepararlos.' }),
      item({ dibujo: 'alreves', nombre: 'Seguir al revés', accion: true, hacer: () => seguir(r.nombre, [...r.pts].reverse()) }),
      r.zona ? null : item({ dibujo: 'borrar', nombre: 'Borrar ruta', accion: true, hacer: () => {
        if (!confirm(`¿Borrar «${r.nombre}»? No se puede deshacer.`)) return;
        const quedan = rutas.filter(x => x !== r);
        if (guardar('senderos.rutas', quedan)) { rutas = quedan; abrir(null); }
      } })),
    r.zona ? el('p', { className: 'nota', textContent: 'Tiempos sin descansos. La dificultad se calcula con la distancia y el desnivel; no mide exposición ni estado del sendero.' }) : null,
    el('p', { className: 'nota', textContent: 'Los avisos cubren los cruces que están en OpenStreetMap. En el cerro puede haber otros.' }),
  ];
}
// ---------- Zonas sin señal ----------
// Condiciones de OpenFreeMap: 3.000 mosaicos y 50 MB por descarga, 4 a la vez, y solo cuando el usuario la pide.
const MAX_MOSAICOS = 1000, MAX_BYTES = 50e6;
let zonas = cargar('senderos.zonas', []), bajando = null;
async function limpiarZonas(quedan) {
  const sirven = new Set(quedan.flatMap(z => mosaicosDeZona(z.caja, 'https://tiles.openfreemap.org/planet/{z}/{x}/{y}.pbf')));
  const c = await caches.open('senderos-zonas');
  await Promise.all((await c.keys()).filter(k => !sirven.has(k.url)).map(k => c.delete(k)));
}
async function bajarZona(caja, sugerido) {
  if (bajando) return;
  if (mosaicosDeZona(caja, '{z}{x}{y}').length > MAX_MOSAICOS) return avisar('La zona es muy grande. Acerca el mapa al lugar donde vas a caminar.');
  const nombre = prompt('Nombre de la zona', sugerido);
  if (nombre == null) return;
  const estado = bajando = { hechos: 0, total: 1, bytes: 0, corte: new AbortController() };
  pintar();
  try {
    navigator.storage?.persist?.(); // pide al navegador no borrar las zonas si falta espacio
    const plantilla = await plantillaZona();
    if (!plantilla) throw new Error('No hay conexión.');
    const cola = mosaicosDeZona(caja, plantilla), c = await caches.open('senderos-zonas');
    estado.total = cola.length;
    const bajar = async url => {
      const clave = claveMapa(url), ya = await c.match(clave);
      if (ya) return (await ya.blob()).size;
      const r = await fetch(url, { cache: 'no-store', signal: AbortSignal.any([estado.corte.signal, AbortSignal.timeout(20000)]) });
      if (r.status === 404) return 0; // mar abierto: no hay mosaico
      if (!r.ok) throw new Error(`El servidor respondió ${r.status}.`);
      const datos = await r.blob();
      await c.put(clave, new Response(datos, { headers: { 'Content-Type': datos.type } }));
      return datos.size;
    };
    await Promise.all(Array.from({ length: 4 }, async () => {
      for (let url; (url = cola.shift()) && !estado.corte.signal.aborted;) {
        estado.bytes += await bajar(url).catch(e => { if (estado.corte.signal.aborted) throw e; return bajar(url); });
        estado.hechos++;
        if (estado.bytes > MAX_BYTES) throw new Error('La zona pesa más de 50 MB. Acerca el mapa.');
        const barra = $('avance');
        if (barra) { barra.max = estado.total; barra.value = estado.hechos; }
      }
    }));
    estado.corte.signal.throwIfAborted();
    await cargarGl(); // deja lista también la biblioteca del mapa
    const nuevas = [{ id: Date.now(), nombre: nombre.trim() || 'Mi zona', caja, mb: estado.bytes / 1e6 }, ...zonas];
    if (!guardar('senderos.zonas', nuevas)) throw new Error('No queda espacio.');
    zonas = nuevas;
    ponerBase(bases.length - 1);
    avisar('Zona guardada. Este es el mapa que verás sin señal.');
  } catch (e) {
    const cancelada = estado.corte.signal.aborted;
    estado.corte.abort();
    await limpiarZonas(zonas);
    avisar(cancelada ? 'Descarga cancelada.' : `No se guardó la zona. ${e.name === 'QuotaExceededError' ? 'No queda espacio en el equipo.' : e.name === 'Error' ? e.message : 'Revisa tu conexión.'}`);
  }
  bajando = null;
  pintar();
}
const avanceZona = () => el('div', { className: 'grupo', style: 'padding:14px' },
  el('p', { textContent: 'Descargando el mapa…' }),
  el('progress', { id: 'avance', max: bajando.total, value: bajando.hechos, ariaLabel: 'Avance de la descarga' }),
  fila(boton('Cancelar', () => bajando.corte.abort())));
function vistaCapas() {
  const z = 11, n = 2 ** z, c = mapa.getCenter(), x = Math.floor((c.lng + 180) / 360 * n), y = Math.floor((1 - Math.asinh(Math.tan(c.lat * RAD)) / Math.PI) / 2 * n);
  const muestras = [`https://a.tile.opentopomap.org/${z}/${x}/${y}.png`, `https://tile.openstreetmap.org/${z}/${x}/${y}.png`];
  const senal = mapa.hasLayer(capaSenderos);
  return [
    cabecera('Mapas', '', () => ir('rutas')),
    el('div', { className: 'modos' }, ...bases.map(([nombre], i) => {
      const b = el('button', { type: 'button', onclick: () => { ponerBase(i); pintar(); } }, muestras[i] ? el('img', { src: muestras[i], alt: '', crossOrigin: 'anonymous' }) : el('i', {}, icono('bajar')), nombre);
      b.setAttribute('aria-pressed', i === base);
      return b;
    })),
    el('div', { style: 'height:16px' }),
    grupo(item({ dibujo: 'trazar', nombre: 'Senderos señalizados', sub: 'Líneas de color sobre el mapa. Necesitan conexión.', valor: senal ? 'Sí' : 'No', hacer: () => {
      senal ? capaSenderos.remove() : capaSenderos.addTo(mapa);
      guardar('senderos.senalizados', !senal);
      pintar();
    } })),
    titulo('Mapas guardados para usar sin señal'),
    zonas.length ? grupo(...zonas.map(z => el('div', { className: 'item' }, icono('listo'),
      el('div', {}, el('b', { textContent: z.nombre }), el('small', { textContent: `${num(z.mb, 1)} MB` })),
      boton('Ver', () => { ponerBase(bases.length - 1); encuadrar([[z.caja[0], z.caja[1]], [z.caja[2], z.caja[3]]]); pintar(); }),
      Object.assign(redondo('borrar', `Borrar el mapa ${z.nombre}`, async () => {
        if (!confirm(`¿Borrar el mapa «${z.nombre}»?`)) return;
        const quedan = zonas.filter(x => x !== z);
        if (!guardar('senderos.zonas', quedan)) return;
        zonas = quedan;
        pintar();
        await limpiarZonas(zonas);
      }, 'peligro'), { disabled: !!bajando })))) : el('p', { className: 'suave', textContent: 'Aún no has guardado ninguno.' }),
    el('div', { style: 'height:12px' }),
    bajando ? avanceZona() : grupo(item({ dibujo: 'bajar', nombre: 'Descargar lo que veo', sub: 'Mueve el mapa al lugar de tu caminata.', accion: true, hacer: () => {
      const b = mapa.getBounds();
      bajarZona([b.getSouth(), b.getWest(), b.getNorth(), b.getEast()], 'Mi zona');
    } })),
  ];
}
addEventListener('offline', () => { if (zonas.length) ponerBase(bases.length - 1); });

async function buscarLugar(texto) {
  try {
    const c = mapa.getCenter();
    // bbox de Chile continental e insular cercano.
    const r = await pedir(`https://photon.komoot.io/api/?limit=1&bbox=-76,-56,-66,-17&lat=${c.lat.toFixed(1)}&lon=${c.lng.toFixed(1)}&q=${encodeURIComponent(texto)}`);
    const f = r.features[0];
    if (!f) return avisar('No encontré ese lugar.');
    ponerAlto('medio');
    ponerCamara(false);
    centrarEn([f.geometry.coordinates[1], f.geometry.coordinates[0]], 14);
    avisar([f.properties.name, f.properties.state].filter(Boolean).join(', '));
  } catch { avisar('No se pudo buscar. Revisa tu conexión.'); }
}async function pedir(url, ms = 15000) {
  const r = await fetch(url, { signal: AbortSignal.timeout(ms) });
  if (!r.ok) throw new Error(r.status);
  return r.json();
}

// ---------- Planificar ----------
let paradas = [], tramos = [], ocupado = false;
const puntosPlan = L.layerGroup();
const planPts = () => tramos.flatMap((t, i) => i ? t.pts.slice(1) : t.pts);
async function agregarParada(p) {
  if (ocupado) return;
  if (paradas.length) {
    ocupado = true;
    pintar();
    const a = paradas.at(-1);
    let t;
    try {
      const g = await pedir(`https://brouter.de/brouter?lonlats=${a[1].toFixed(5)},${a[0].toFixed(5)}|${p[1].toFixed(5)},${p[0].toFixed(5)}&profile=hiking-mountain&alternativeidx=0&format=geojson`);
      t = { pts: g.features[0].geometry.coordinates.map(c => [c[1], c[0], c[2] ?? null, null]) };
      if (t.pts.length < 2) throw new Error();
    } catch {
      t = { recta: true, pts: [[...a, null, null], [...p, null, null]] };
    }
    tramos.push(t);
    ocupado = false;
  }
  paradas.push(p);
  refrescarPlan();
}
function refrescarPlan() {
  puntosPlan.clearLayers();
  paradas.forEach((p, i) => L.marker(p, { interactive: false, icon: L.divIcon({ className: 'parada', iconSize: [26, 26], html: String(i + 1) }) }).addTo(puntosPlan));
  pintarMapa();
  pintar();
}
function limpiarPlan() { paradas = []; tramos = []; refrescarPlan(); }
mapa.on('click', e => { if (vista === 'planificar') agregarParada([e.latlng.lat, e.latlng.lng]); });
function vistaPlanificar() {
  const pts = planPts(), d = pts.length ? resumen(pts) : null;
  const guardarPlan = () => {
    const nombre = prompt('Nombre de la ruta', 'Mi ruta');
    if (nombre == null) return;
    const r = agregarRuta(nombre.trim() || 'Mi ruta', pts);
    if (r) { limpiarPlan(); pestana = 'Mis rutas'; abrir(r); }
  };
  const apagar = b => Object.assign(b, { disabled: ocupado });
  let va = 0;
  return [
    cabecera('Nueva ruta', ocupado ? 'Buscando el sendero…' : paradas.length ? '' : 'Toca el mapa para empezar', () => ir('rutas'),
      pts.length ? apagar(redondo('listo', 'Guardar ruta', guardarPlan, 'principal')) : null,
      paradas.length ? apagar(redondo('borrar', 'Limpiar', limpiarPlan)) : null),
    d ? cifras([[km(d.dist), 'Distancia'], [dura(d.estimado), 'Tiempo'], ...(d.conAltura ? [[`${num(d.sube)} m`, 'Subida']] : [])])
      : el('p', { textContent: paradas.length ? 'Ahora toca el siguiente punto.' : 'Marca los puntos por donde quieres pasar. La ruta los une por los senderos del mapa.' }),
    tramos.some(t => t.recta) ? el('p', { className: 'peligro', textContent: 'Hay tramos en línea recta porque no encontré un sendero ahí. No confíes en ellos para caminar.' }) : null,
    d ? dibujarPerfil(pts) : null,
    paradas.length ? titulo('Puntos') : null,
    paradas.length ? grupo(...paradas.map((_, i) => {
      if (i) va += resumen(tramos[i - 1].pts).dist;
      return item({ antes: el('span', { className: 'parada', style: 'width:26px;height:26px;flex:none', textContent: i + 1 }), nombre: i ? `Punto ${i + 1}` : 'Inicio', valor: i ? km(va) : '' });
    }), apagar(item({ dibujo: 'deshacer', nombre: 'Quitar el último punto', accion: true, hacer: () => { paradas.pop(); tramos.pop(); refrescarPlan(); } })),
    d ? apagar(item({ dibujo: 'alreves', nombre: 'Volver al inicio', accion: true, hacer: () => agregarParada(paradas[0]) })) : null) : null,
  ];
}

// ---------- Terreno: brújula, sol, clima y emergencias ----------let terrenoListo = false, rumboOn = false;
function alGirar(e) {
  // iPhone entrega el rumbo directo; Android, el giro en sentido contrario.
  const r = e.webkitCompassHeading ?? (e.absolute && e.alpha != null ? 360 - e.alpha : null);
  if (r == null || !$('aguja')) return;
  const g = Math.round(r + (screen.orientation?.angle || 0)) % 360;
  $('aguja').setAttribute('transform', `rotate(${-g} 50 50)`);
  $('rumbo').textContent = `${g}° ${['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'][Math.round(g / 45) % 8]}`;
}
async function encenderBrujula() {
  if (rumboOn) return;
  try {
    if (await globalThis.DeviceOrientationEvent?.requestPermission?.() === 'denied') return avisar('Sin permiso para usar la brújula.');
  } catch { return avisar('No se pudo activar la brújula.'); }
  rumboOn = true;
  addEventListener('ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation', alGirar);
  setTimeout(() => { if ($('rumbo')?.textContent === '—') avisar('Este equipo no tiene brújula. Pruébala en el teléfono.'); }, 2500);
}
function vistaTerreno() {
  const c = mapa.getCenter(), [lat, lon] = pos || [c.lat, c.lng];
  terrenoListo = !!pos;
  const ahora = new Date(), sol = SunCalc.getTimes(ahora, lat, lon), luna = SunCalc.getMoonIllumination(ahora);
  const queda = (sol.sunset - ahora) / 1000, deDia = ahora > sol.sunrise && queda > 0;
  const brujula = el('div', { className: 'brujula' });
  brujula.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-width="3"/><g id="aguja"><path d="M50 12 L60 50 H40Z" fill="#dc3b3b"/><path d="M50 88 L60 50 H40Z" fill="currentColor" opacity=".45"/></g></svg>';
  brujula.append(el('div', {}, el('b', { id: 'rumbo', textContent: '—', style: 'font-size:24px;display:block' }), boton('Activar brújula', encenderBrujula)));
  const coord = `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
  const clima = el('div', {}, el('p', { className: 'suave', textContent: 'Cargando el clima…' }));
  verClima(clima, lat, lon);
  return [
    cabecera('Terreno', pos ? 'Datos de tu ubicación' : 'Datos del centro del mapa', () => ir('rutas')),
    titulo('Emergencias'), grupo(...[['136', 'Socorro Andino'], ['131', 'Ambulancia'], ['133', 'Carabineros'], ['130', 'Incendio forestal']]
      .map(([n, t]) => item({ dibujo: 'telefono', nombre: t, valor: n, href: `tel:${n}` }))),
    titulo('Tu posición'), grupo(
      item({ dibujo: 'copiar', nombre: coord, sub: `${pos?.[2] != null ? `${num(pos[2])} m de altura · ` : ''}Toca para copiar`, accion: true, hacer: () => navigator.clipboard.writeText(coord).then(() => avisar('Coordenadas copiadas.'), () => avisar('No se pudo copiar.')) })),
    titulo('Brújula'), brujula,
    titulo('Luz'), cifras([[hora(sol.sunrise), 'Amanece'], [hora(sol.sunset), 'Oscurece'], [deDia ? dura(queda) : 'De noche', 'Luz']]),
    el('p', { className: 'nota', textContent: `Luna iluminada al ${num(luna.fraction * 100)} %.` }),
    titulo('Clima'), clima,
  ];
}
const pedirClima = (lat, lon) => pedir(`https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(2)}&longitude=${lon.toFixed(2)}&current=temperature_2m,wind_speed_10m&daily=temperature_2m_min,temperature_2m_max,precipitation_probability_max&timezone=auto&forecast_days=3`);
async function verClima(caja, lat, lon) {
  try {
    const r = await pedirClima(lat, lon);
    caja.replaceChildren(grupo(
      item({ dibujo: 'sol', nombre: 'Ahora', valor: `${num(r.current.temperature_2m)} °C · viento ${num(r.current.wind_speed_10m)} km/h` }),
      ...r.daily.time.map((_, i) => item({ nombre: ['Hoy', 'Mañana', 'Pasado mañana'][i], valor: `${num(r.daily.temperature_2m_min[i])} a ${num(r.daily.temperature_2m_max[i])} °C · lluvia ${num(r.daily.precipitation_probability_max[i] ?? 0)} %` }))),
      el('p', { className: 'nota' }, el('a', { href: 'https://open-meteo.com/', textContent: 'Datos de Open-Meteo', style: 'color:inherit' })));
  } catch { caja.replaceChildren(el('p', { className: 'suave', textContent: 'El clima necesita conexión.' })); }
}
let turnoClima = 0;
async function climaMapa(lat, lon) {
  const turno = ++turnoClima, b = $('clima');
  let t = '';
  try { t = `${num((await pedirClima(lat, lon)).current.temperature_2m)} °C`; } catch { /* sin conexión no se muestra */ }
  if (turno !== turnoClima) return;
  b.replaceChildren(...(t ? [icono('sol'), t] : []));
  b.ariaLabel = `${t} ${abierta ? 'en el inicio de la ruta' : 'en San José de Maipo'}. Ver brújula, sol y emergencias`;
  b.hidden = !t || !!sigo;
}

// ---------- Navegación ----------
let vista = 'rutas';
const vistas = { rutas: vistaRutas, grabar: vistaGrabar, planificar: vistaPlanificar, terreno: vistaTerreno, capas: vistaCapas };
function pintar() {
  const [cab, ...resto] = vistas[vista]();
  $('cab').replaceChildren(cab);
  $('vista').replaceChildren(...resto.filter(Boolean));
}
function ir(v) {
  vista = v;
  ponerAlto('medio');
  pintar();
  pintarMapa();
  $('vista').scrollTop = 0;
}
for (const [id, dibujo, v] of [['trazar', 'trazar', 'planificar'], ['grabar', 'grabar', 'grabar'], ['capas', 'capas', 'capas'], ['clima', null, 'terreno']]) {
  if (dibujo) $(id).append(icono(dibujo));
  $(id).onclick = () => ir(v);
}
$('ubicar').append(icono('ubicar'));
esEscritorio.onchange = () => ponerAlto('medio');

if (!navigator.onLine && zonas.length) ponerBase(bases.length - 1);
ponerAlto('medio');
abrir(null);
const seguia = cargar('senderos.sigo', null);
if (grab) { vista = 'grabar'; grabar({ ...grab, pausa: true }); avisar('Recuperé tu caminata. Toca Continuar para seguir grabando.'); }
if (seguia) seguir(seguia.nombre, seguia.pts, seguia.vuelta); else pintarMapa(!grab);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
