const $ = id => document.getElementById(id);
function el(tag, props = {}, ...hijos) {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...hijos.filter(h => h != null));
  return n;
}
const boton = (texto, onclick, className = '') => el('button', { type: 'button', textContent: texto, onclick, className });
const fila = (...b) => el('div', { className: 'fila' }, ...b);
const datos = pares => el('div', { className: 'datos' }, ...pares.map(([v, n]) => el('div', {}, el('b', { textContent: v }), el('span', { textContent: n }))));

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

// ---------- Mapa ----------
const mapa = L.map('mapa', { zoomControl: false }).setView(cargar('senderos.centro', [-33.365, -70.58]), cargar('senderos.zoom', 13));
mapa.on('moveend', () => {
  const c = mapa.getCenter();
  guardar('senderos.centro', [c.lat, c.lng]);
  guardar('senderos.zoom', mapa.getZoom());
});
const osm = '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
const bases = [
  ['Topográfico', L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', { maxZoom: 19, maxNativeZoom: 17, crossOrigin: true, attribution: `${osm}, SRTM | © <a href="https://opentopomap.org">OpenTopoMap</a> (CC-BY-SA)` })],
  ['Calles', L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, crossOrigin: true, attribution: osm })],
];
const capaSenderos = L.tileLayer('https://tile.waymarkedtrails.org/hiking/{z}/{x}/{y}.png', { maxZoom: 19, maxNativeZoom: 18, crossOrigin: true, attribution: '<a href="https://hiking.waymarkedtrails.org">Waymarked Trails</a>' }).addTo(mapa);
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
  $('capa').textContent = bases[i][0];
  $('capa').setAttribute('aria-label', `Mapa: ${bases[i][0]}. Cambiar`);
}
ponerBase(0);
$('capa').onclick = () => ponerBase((base + 1) % bases.length);
$('senderos').onclick = () => {
  const ver = !mapa.hasLayer(capaSenderos);
  ver ? capaSenderos.addTo(mapa) : capaSenderos.remove();
  $('senderos').setAttribute('aria-pressed', ver);
};

const dibujo = L.layerGroup().addTo(mapa);
const marcador = L.circleMarker([0, 0], { radius: 7, color: '#fff', weight: 3, fillColor: '#16211a', fillOpacity: 1 });
function dibujarRuta(pts, encuadrar) {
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
  } else L.polyline(linea.getLatLngs(), { color: '#1f7a45', weight: 5 }).addTo(dibujo);
  if (encuadrar) mapa.fitBounds(linea.getBounds(), { padding: [30, 30] });
}

function dibujarPerfil(pts) {
  const t = perfil(pts);
  if (!t.length) return el('p', { className: 'suave', textContent: 'Esta ruta no trae alturas.' });
  const total = t.at(-1).x, eles = t.map(m => m.ele), min = Math.min(...eles), alto = Math.max(Math.max(...eles) - min, 40);
  const X = m => m.x / total * 600, Y = m => 100 - (m.ele - min) / alto * 90;
  const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 600 110');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('class', 'perfil');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `Perfil de altura, de ${num(min)} a ${num(Math.max(...eles))} metros`);
  for (let i = 1; i < t.length; i++) {
    const p = document.createElementNS(ns, 'polygon');
    p.setAttribute('points', `${X(t[i - 1])},110 ${X(t[i - 1])},${Y(t[i - 1])} ${X(t[i]) + .6},${Y(t[i])} ${X(t[i]) + .6},110`);
    p.setAttribute('fill', colorPendiente(t[i].pendiente));
    svg.append(p);
  }
  const pie = el('p', { className: 'suave', textContent: 'Verde suave, amarillo medio, naranjo fuerte, rojo muy empinado. Recorre el perfil para ver cada punto.' });
  svg.onpointermove = svg.onpointerdown = e => {
    const c = svg.getBoundingClientRect();
    const m = t[Math.max(0, Math.min(t.length - 1, Math.round((e.clientX - c.left) / c.width * (t.length - 1))))];
    marcador.setLatLng([m.lat, m.lon]).addTo(mapa);
    pie.textContent = `${km(m.x)} · ${num(m.ele)} m de altura · pendiente ${num(m.pendiente)} %`;
  };
  return el('div', {}, svg, pie);
}

function resumenDatos(pts) {
  const r = resumen(pts);
  return datos([[km(r.dist), 'Distancia'],
    ...(r.conAltura ? [[`${num(r.sube)} m`, 'Subida'], [`${num(r.baja)} m`, 'Bajada'], [`${num(r.max)} m`, 'Altura máxima']] : []),
    r.enMarcha ? [dura(r.enMarcha), 'En marcha'] : [dura(r.estimado), 'Tiempo estimado']]);
}

// ---------- GPS ----------
let pos = null, vigia = null, centrar = false;
const yo = L.circleMarker([0, 0], { radius: 8, color: '#fff', weight: 3, fillColor: '#2374e1', fillOpacity: 1 });
const margen = L.circle([0, 0], { radius: 0, weight: 0, fillColor: '#2374e1', fillOpacity: .15, interactive: false });
function encenderGps() {
  if (vigia != null) return;
  if (!navigator.geolocation) return avisar('Este equipo no entrega ubicación.');
  vigia = navigator.geolocation.watchPosition(alMoverse, e => {
    if (e.code !== 1) return avisar('Buscando señal de GPS…');
    navigator.geolocation.clearWatch(vigia);
    vigia = null;
    avisar('Sin permiso de ubicación. Actívalo en los ajustes del navegador.');
  }, { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 });
}
function alMoverse({ coords: c, timestamp }) {
  pos = [c.latitude, c.longitude, c.altitude, timestamp];
  yo.setLatLng(pos.slice(0, 2)).addTo(mapa);
  margen.setLatLng(pos.slice(0, 2)).setRadius(c.accuracy).addTo(mapa);
  if (centrar) { centrar = false; mapa.setView(pos.slice(0, 2), Math.max(mapa.getZoom(), 15)); }
  if (grab && !grab.pausa && c.accuracy <= 40 && (!grab.pts.length || metros(grab.pts.at(-1), pos) >= 5)) {
    grab.pts.push(pos);
    guardar('senderos.grabando', grab);
    trazo.addLatLng(pos.slice(0, 2));
    if (vista === 'grabar') pintar();
  }
  if (sigo) actualizarSeguir();
  if (vista === 'terreno' && !terrenoListo) pintar();
}
$('ubicar').onclick = () => {
  if (pos) mapa.setView(pos.slice(0, 2), Math.max(mapa.getZoom(), 15)); else centrar = true;
  encenderGps();
};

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
function vistaGrabar() {
  if (!grab) return [
    el('h2', { textContent: 'Grabar una caminata' }),
    el('p', { textContent: 'Guarda tu recorrido, distancia y desnivel. Si el navegador se cierra, lo caminado no se pierde.' }),
    el('p', { className: 'suave', textContent: 'Deja la pantalla encendida: con ella apagada el navegador deja de recibir el GPS.' }),
    fila(boton('Empezar a grabar', () => { centrar = true; grabar({ pts: [], pausa: false }); }, 'principal')),
  ];
  const hay = grab.pts.length > 1;
  return [
    el('h2', { textContent: grab.pausa ? 'En pausa' : hay ? 'Grabando' : 'Esperando la señal del GPS…' }),
    resumenDatos(grab.pts),
    fila(
      boton(grab.pausa ? 'Continuar' : 'Pausar', () => grabar({ ...grab, pausa: !grab.pausa }), 'principal'),
      hay ? boton('Volver al inicio', () => seguir('Volver al inicio', [...grab.pts].reverse())) : null,
      boton('Terminar', () => {
        if (!hay) return grabar(null);
        const nombre = prompt('Nombre de la caminata', `Caminata del ${new Date().toLocaleDateString('es-CL')}`);
        if (nombre == null) return;
        const r = agregarRuta(nombre.trim() || 'Caminata', grab.pts);
        if (!r) return;
        if (sigo) seguir(null);
        grabar(null);
        abrir(r);
      }),
    ),
  ];
}

// ---------- Seguir una ruta ----------
let sigo = null;
function seguir(nombre, pts) {
  sigo = nombre == null ? null : { nombre, pts, d: acumuladas(pts), va: 0, fuera: false };
  if (sigo) { dibujarRuta(pts); encenderGps(); }
  pantallaEncendida();
  actualizarSeguir();
}
function actualizarSeguir() {
  const caja = $('seguir');
  caja.hidden = !sigo;
  if (!sigo) return;
  const fin = boton('Dejar', () => seguir(null));
  if (!pos) { caja.className = ''; return caja.replaceChildren(el('span', { textContent: 'Esperando la señal del GPS…' }), fin); }
  const u = ubicarEnRuta(sigo.pts, sigo.d, pos, sigo.va), total = sigo.d.at(-1);
  const fuera = u.fuera > 50;
  if (fuera && !sigo.fuera) navigator.vibrate?.([300, 150, 300]);
  sigo.fuera = fuera;
  if (!fuera) sigo.va = u.va;
  const resto = resumen(sigo.pts.filter((_, i) => sigo.d[i] >= sigo.va));
  const texto = fuera ? `Estás a ${km(u.fuera)} de la ruta`
    : total - sigo.va < 30 ? 'Llegaste' : `Faltan ${km(total - sigo.va)} · ${dura(resto.estimado)}`;
  caja.className = fuera ? 'fuera' : '';
  caja.replaceChildren(el('div', { style: 'flex:1' }, el('b', { textContent: texto }), el('progress', { max: total, value: sigo.va, ariaLabel: 'Avance en la ruta' })), fin);
}

// ---------- Rutas guardadas ----------
let abierta = null;
function abrir(r) {
  abierta = r;
  vista = 'rutas';
  pintar();
  if (r) dibujarRuta(r.pts, true); else if (!sigo) dibujarRuta([]);
}
function exportar(r) {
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
  if (ultima) abrir(ultima);
};
function vistaRutas() {
  if (abierta) {
    const r = abierta;
    return [
      boton('‹ Mis rutas', () => abrir(null)),
      el('h2', { textContent: r.nombre, style: 'margin-top:12px' }),
      r.zona ? el('p', { textContent: `Solo ida: suma el regreso. ${r.nota}` }) : null,
      resumenDatos(r.pts), dibujarPerfil(r.pts),
      fila(boton('Seguir', () => seguir(r.nombre, r.pts), 'principal'),
        boton('Seguir al revés', () => seguir(r.nombre, [...r.pts].reverse())),
        boton('Exportar GPX', () => exportar(r)),
        r.zona ? null : boton('Borrar', () => {
          if (!confirm(`¿Borrar «${r.nombre}»? No se puede deshacer.`)) return;
          const quedan = rutas.filter(x => x !== r);
          if (guardar('senderos.rutas', quedan)) { rutas = quedan; abrir(null); }
        }, 'peligro')),
      ...(bajando ? avanceZona() : [fila(boton('Descargar su mapa para usar sin señal', () => {
        const b = L.latLngBounds(r.pts.map(p => [p[0], p[1]])).pad(.2);
        bajarZona([b.getSouth(), b.getWest(), b.getNorth(), b.getEast()], r.nombre);
      }))]),
    ];
  }
  return [
    buscador(),
    ...rutas.map(filaRuta),
    rutas.length ? null : el('p', { textContent: 'Aún no tienes rutas. Planifica una sobre el mapa, graba una caminata o importa un archivo GPX.' }),
    fila(boton('Importar GPX', () => $('archivo').click()), rutas.length ? null : boton('Planificar una ruta', () => ir('planificar'), 'principal')),
    el('h2', { textContent: 'Rutas para conocer', style: 'margin-top:20px' }),
    ...[...new Set(CATALOGO.map(r => r.zona))].map(zona => {
      const de = CATALOGO.filter(r => r.zona === zona);
      return el('details', { open: zona === zonaAbierta, ontoggle: e => { if (e.target.open) zonaAbierta = zona; else if (zonaAbierta === zona) zonaAbierta = null; }, name: 'catalogo' },
        el('summary', { textContent: `${zona} (${de.length})` }), ...de.map(filaRuta));
    }),
    ...seccionZonas(),
  ];
}
let zonaAbierta = null;
function filaRuta(r) {
  const s = resumen(r.pts), b = boton(r.nombre, () => abrir(r), 'ruta');
  b.append(el('span', { className: 'suave', textContent: [km(s.dist), s.conAltura && `sube ${num(s.sube)} m`, r.fecha && new Date(r.fecha).toLocaleDateString('es-CL')].filter(Boolean).join(' · ') }));
  return b;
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
const avanceZona = () => [
  el('p', { textContent: 'Descargando la zona…' }),
  el('progress', { id: 'avance', max: bajando.total, value: bajando.hechos, ariaLabel: 'Avance de la descarga' }),
  fila(boton('Cancelar', () => bajando.corte.abort())),
];
function seccionZonas() {
  return [
    el('h2', { textContent: 'Zonas sin señal', style: 'margin-top:20px' }),
    ...zonas.map(z => {
      const ver = boton(z.nombre, () => { ponerBase(bases.length - 1); mapa.fitBounds([[z.caja[0], z.caja[1]], [z.caja[2], z.caja[3]]]); }, 'ruta');
      ver.append(el('span', { className: 'suave', textContent: `${num(z.mb, 1)} MB` }));
      const borrar = boton('Borrar', async () => {
        if (!confirm(`¿Borrar la zona «${z.nombre}»?`)) return;
        const quedan = zonas.filter(x => x !== z);
        if (!guardar('senderos.zonas', quedan)) return;
        zonas = quedan;
        pintar();
        await limpiarZonas(zonas);
      }, 'peligro');
      borrar.disabled = !!bajando;
      return el('div', { className: 'zona' }, ver, borrar);
    }),
    ...(bajando ? avanceZona() : [

      el('p', { className: 'suave', textContent: 'Mueve el mapa al lugar de tu caminata y descárgalo antes de salir.' }),
      fila(boton('Descargar lo que veo', () => {
        const b = mapa.getBounds();
        bajarZona([b.getSouth(), b.getWest(), b.getNorth(), b.getEast()], 'Mi zona');
      })),
    ]),
  ];
}
addEventListener('offline', () => { if (zonas.length) ponerBase(bases.length - 1); });

function buscador() {
  const campo = el('input', { type: 'search', placeholder: 'Buscar cerro, parque o ciudad', ariaLabel: 'Buscar un lugar en Chile', required: true });
  return el('form', { onsubmit: async e => {
    e.preventDefault();
    try {
      const c = mapa.getCenter();
      // bbox de Chile continental e insular cercano.
      const r = await pedir(`https://photon.komoot.io/api/?limit=1&bbox=-76,-56,-66,-17&lat=${c.lat.toFixed(1)}&lon=${c.lng.toFixed(1)}&q=${encodeURIComponent(campo.value)}`);
      const f = r.features[0];
      if (!f) return avisar('No encontré ese lugar.');
      mapa.setView([f.geometry.coordinates[1], f.geometry.coordinates[0]], 14);
      avisar([f.properties.name, f.properties.state].filter(Boolean).join(', '));
    } catch { avisar('No se pudo buscar. Revisa tu conexión.'); }
  } }, campo, el('button', { textContent: 'Buscar' }));
}
async function pedir(url, ms = 15000) {
  const r = await fetch(url, { signal: AbortSignal.timeout(ms) });
  if (!r.ok) throw new Error(r.status);
  return r.json();
}

// ---------- Planificar ----------
let paradas = [], tramos = [], ocupado = false;
const puntosPlan = L.layerGroup().addTo(mapa);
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
  paradas.forEach((p, i) => L.circleMarker(p, { radius: 7, color: '#fff', weight: 3, fillColor: i ? '#1f7a45' : '#16211a', fillOpacity: 1 }).addTo(puntosPlan));
  dibujarRuta(planPts());
  pintar();
}
function limpiarPlan() { paradas = []; tramos = []; refrescarPlan(); }
mapa.on('click', e => { if (vista === 'planificar') agregarParada([e.latlng.lat, e.latlng.lng]); });
function vistaPlanificar() {
  const pts = planPts();
  return [
    el('h2', { textContent: ocupado ? 'Buscando el sendero…' : paradas.length ? 'Nueva ruta' : 'Toca el mapa para empezar' }),
    pts.length ? resumenDatos(pts) : el('p', { textContent: paradas.length ? 'Ahora toca el siguiente punto.' : 'Marca los puntos por donde quieres pasar. La ruta los une por los senderos del mapa.' }),
    tramos.some(t => t.recta) ? el('p', { className: 'peligro', textContent: 'Hay tramos en línea recta porque no encontré un sendero ahí. No confíes en ellos para caminar.' }) : null,
    pts.length ? dibujarPerfil(pts) : null,
    paradas.length ? fila(
      ...[
        pts.length ? boton('Guardar', () => {
          const nombre = prompt('Nombre de la ruta', 'Mi ruta');
          if (nombre == null) return;
          const r = agregarRuta(nombre.trim() || 'Mi ruta', pts);
          if (r) { limpiarPlan(); abrir(r); }
        }, 'principal') : null,
        pts.length ? boton('Volver al inicio', () => agregarParada(paradas[0])) : null,
        boton('Deshacer', () => { paradas.pop(); tramos.pop(); refrescarPlan(); }),
        boton('Limpiar', limpiarPlan),
      ].filter(Boolean).map(b => Object.assign(b, { disabled: ocupado }))) : null,
  ];
}

// ---------- Terreno: brújula, sol, clima y emergencias ----------
let terrenoListo = false, rumboOn = false;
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
    el('p', { className: 'suave', textContent: pos ? 'Datos de tu ubicación.' : 'Datos del centro del mapa. Toca «Mi ubicación» para usar la tuya.' }),
    brujula,
    datos([[hora(sol.sunrise), 'Sale el sol'], [hora(sol.sunset), 'Se pone el sol'], [deDia ? dura(queda) : 'De noche', 'Luz que queda'], [`${num(luna.fraction * 100)} %`, 'Luna iluminada']]),
    el('h2', { textContent: 'Clima' }), clima,
    el('h2', { textContent: 'Coordenadas' }),
    el('p', { textContent: coord + (pos?.[2] != null ? ` · ${num(pos[2])} m` : '') }),
    fila(boton('Copiar', () => navigator.clipboard.writeText(coord).then(() => avisar('Coordenadas copiadas.'), () => avisar('No se pudo copiar.')))),
    el('h2', { textContent: 'Emergencias en Chile' }),
    fila(...[['136', 'Socorro Andino'], ['131', 'Ambulancia'], ['133', 'Carabineros'], ['130', 'Incendio forestal']]
      .map(([n, t]) => el('a', { className: 'boton', href: `tel:${n}`, textContent: `${t} ${n}`, style: 'text-decoration:none' }))),
  ];
}
async function verClima(caja, lat, lon) {
  try {
    const r = await pedir(`https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(2)}&longitude=${lon.toFixed(2)}&current=temperature_2m,wind_speed_10m&daily=temperature_2m_min,temperature_2m_max,precipitation_probability_max&timezone=auto&forecast_days=3`);
    caja.replaceChildren(
      datos([[`${num(r.current.temperature_2m)} °C`, 'Ahora'], [`${num(r.current.wind_speed_10m)} km/h`, 'Viento']]),
      ...r.daily.time.map((_, i) => el('p', { textContent: `${['Hoy', 'Mañana', 'Pasado mañana'][i]}: ${num(r.daily.temperature_2m_min[i])} a ${num(r.daily.temperature_2m_max[i])} °C, lluvia ${num(r.daily.precipitation_probability_max[i] ?? 0)} %` })),
      el('p', { className: 'suave' }, el('a', { href: 'https://open-meteo.com/', textContent: 'Datos de Open-Meteo', style: 'color:inherit' })));
  } catch { caja.replaceChildren(el('p', { className: 'suave', textContent: 'El clima necesita conexión.' })); }
}

// ---------- Navegación ----------
let vista = 'rutas';
const vistas = { rutas: vistaRutas, grabar: vistaGrabar, planificar: vistaPlanificar, terreno: vistaTerreno };
function pintar() {
  document.querySelectorAll('nav button').forEach(b => b.dataset.vista === vista ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  $('vista').replaceChildren(...vistas[vista]().filter(Boolean));
}
function achicar(si) {
  document.body.classList.toggle('chico', si);
  $('asa').setAttribute('aria-expanded', !si);
  mapa.invalidateSize();
}
function ir(v) {
  vista = v;
  achicar(false);
  if (v === 'planificar') refrescarPlan(); else pintar();
  $('vista').scrollTop = 0;
}
document.querySelectorAll('nav button').forEach(b => { b.onclick = () => { if (b.dataset.vista === 'rutas') abierta = null; ir(b.dataset.vista); }; });
$('asa').onclick = () => achicar(!document.body.classList.contains('chico'));

if (!navigator.onLine && zonas.length) ponerBase(bases.length - 1);
if (grab) { vista = 'grabar'; grabar({ ...grab, pausa: true }); avisar('Recuperé tu caminata. Toca Continuar para seguir grabando.'); } else pintar();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
