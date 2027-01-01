// Estilo del mapa que se puede descargar. `plantilla` es la dirección de los mosaicos de OpenFreeMap.
function estiloZona(plantilla) {
  const raiz = new URL('.', location.href).href;
  const de = (...clases) => ['in', ['get', 'class'], ['literal', clases]];
  const ancho = (...p) => ['interpolate', ['exponential', 1.5], ['zoom'], ...p];
  const capa = (id, type, origen, paint, extra = {}) => ({ id, type, source: 'mapa', 'source-layer': origen, paint, ...extra });
  const texto = (id, origen, campo, tam, color, extra = {}, layout = {}) => capa(id, 'symbol', origen,
    { 'text-color': color, 'text-halo-color': '#fff', 'text-halo-width': 1.5 },
    { ...extra, layout: { 'text-field': campo, 'text-font': ['Noto Sans Regular'], 'text-size': tam, ...layout } });
  const nombre = ['coalesce', ['get', 'name:es'], ['get', 'name']];
  const linea = { 'line-cap': 'round', 'line-join': 'round' };
  return {
    version: 8,
    glyphs: `${raiz}letras-{range}.pbf?f={fontstack}`,
    sources: {
      mapa: { type: 'vector', tiles: [plantilla], maxzoom: 14,
        attribution: '<a href="https://openfreemap.org">OpenFreeMap</a> © <a href="https://www.openmaptiles.org/">OpenMapTiles</a> © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' },
      relieve: { type: 'raster-dem', tiles: [RELIEVE], tileSize: 256, maxzoom: 12, encoding: 'terrarium', attribution: 'Relieve: USGS, NOAA' },
    },
    layers: [
      { id: 'fondo', type: 'background', paint: { 'background-color': '#f1efe4' } },
      capa('suelo', 'fill', 'landcover', { 'fill-opacity': .8, 'fill-color': ['match', ['get', 'class'], 'wood', '#bcd6a4', 'grass', '#d5e3b5', 'ice', '#eaf6fb', 'sand', '#f0e3bd', 'rock', '#dcd7cf', 'wetland', '#c5ddc9', '#e6ead2'] }),
      capa('ciudad', 'fill', 'landuse', { 'fill-color': '#e5e1da' }, { filter: de('residential', 'commercial', 'industrial', 'retail') }),
      capa('parque', 'line', 'park', { 'line-color': '#3f8f4f', 'line-width': 1.5, 'line-dasharray': [4, 2] }),
      { id: 'sombra', type: 'hillshade', source: 'relieve', paint: { 'hillshade-exaggeration': .55, 'hillshade-shadow-color': '#54483a', 'hillshade-highlight-color': '#fffdf5' } },
      capa('agua', 'fill', 'water', { 'fill-color': '#9cc9e6' }),
      capa('rio', 'line', 'waterway', { 'line-color': '#5a9fcb', 'line-width': ancho(10, .5, 16, 3) }),
      capa('edificio', 'fill', 'building', { 'fill-color': '#d3cdc4' }, { minzoom: 14 }),
      capa('calle-borde', 'line', 'transportation', { 'line-color': '#a59c8d', 'line-width': ancho(11, 1, 14, 3.5, 18, 18) }, { filter: de('minor', 'service', 'tertiary', 'secondary', 'primary', 'trunk', 'motorway'), layout: linea }),
      capa('calle', 'line', 'transportation', { 'line-color': ['match', ['get', 'class'], 'motorway', '#f0a35a', 'trunk', '#f5bd75', 'primary', '#f9d98a', 'secondary', '#fbeaae', '#fff'], 'line-width': ancho(11, .5, 14, 2.2, 18, 15) }, { filter: de('minor', 'service', 'tertiary', 'secondary', 'primary', 'trunk', 'motorway'), layout: linea }),
      capa('huella', 'line', 'transportation', { 'line-color': '#9a6a33', 'line-width': ancho(12, 1, 17, 4), 'line-dasharray': [5, 2] }, { filter: de('track') }),
      capa('sendero-borde', 'line', 'transportation', { 'line-color': '#fff', 'line-opacity': .8, 'line-width': ancho(12, 2.5, 17, 7) }, { filter: de('path') }),
      capa('sendero', 'line', 'transportation', { 'line-color': '#b3261e', 'line-width': ancho(12, 1.2, 17, 3.5), 'line-dasharray': [3, 1.5] }, { filter: de('path') }),
      capa('limite', 'line', 'boundary', { 'line-color': '#7c6a8e', 'line-width': 1.5, 'line-dasharray': [5, 3] }, { filter: ['<=', ['get', 'admin_level'], 4] }),
      texto('n-rio', 'waterway', nombre, 12, '#2c6f9c', { minzoom: 12 }, { 'symbol-placement': 'line' }),
      texto('n-agua', 'water_name', nombre, 13, '#2c6f9c'),
      texto('n-camino', 'transportation_name', nombre, 12, '#4b4238', { minzoom: 13 }, { 'symbol-placement': 'line' }),
      texto('n-parque', 'park', nombre, 13, '#2c6b3a', { minzoom: 9 }),
      texto('n-lugar', 'poi', nombre, 12, '#4b4238', { minzoom: 14, filter: ['in', ['get', 'subclass'], ['literal', ['alpine_hut', 'wilderness_hut', 'camp_site', 'shelter', 'viewpoint', 'drinking_water', 'ranger_station', 'information', 'picnic_site', 'hospital', 'police']]] }),
      texto('n-cerro', 'mountain_peak', ['concat', '▲ ', nombre, ['case', ['has', 'ele'], ['concat', '\n', ['to-string', ['get', 'ele']], ' m'], '']], 13, '#5a3a1c', { minzoom: 9 }),
      texto('n-ciudad', 'place', nombre, ['match', ['get', 'class'], 'city', 18, 'town', 16, 13], '#2b2b2b', { filter: de('city', 'town', 'village', 'suburb', 'hamlet', 'neighbourhood') }),
    ],
  };
}
