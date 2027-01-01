# Senderos

App web de trekking para Chile: mapa topográfico con senderos, planificación por senderos reales, grabación, GPX, perfil de altura por pendiente, seguimiento con aviso si te sales de la ruta, brújula, sol, clima y emergencias.

Se abre en el navegador, sin instalar nada. Tus rutas quedan guardadas solo en tu equipo.

**Qué sale de tu equipo:** los puntos que marcas al planificar van a brouter.de, lo que buscas a photon.komoot.io, una ubicación aproximada a open-meteo.com y las zonas que miras a los servidores del mapa.

**Límites:** con la pantalla apagada el navegador deja de grabar. Sin señal se ven las zonas descargadas (Rutas › Zonas sin señal) y el mapa que ya miraste; planificar necesita conexión. Lleva siempre un mapa de respaldo.

## Créditos

- Mapa: © colaboradores de OpenStreetMap, OpenTopoMap (CC-BY-SA), Waymarked Trails
- Zonas sin señal: OpenFreeMap, © OpenMapTiles, © OpenStreetMap. Relieve: Terrain Tiles (USGS, NOAA)
- Diseño de la interfaz inspirado en [OpenHikes](https://github.com/ZsomborRajki/OpenHikes) (MIT). No incluye su código.
- Rutas incluidas (`rutas-chile.js`): © colaboradores de OpenStreetMap, [ODbL](https://opendatacommons.org/licenses/odbl/)
- Rutas: BRouter. Búsqueda: Photon. Clima: Open-Meteo (uso no comercial)
- Código incluido: [Leaflet](https://leafletjs.com) 1.9.4 y [SunCalc](https://github.com/mourner/suncalc) 1.9.0 (BSD-2), [MapLibre GL](https://maplibre.org) 5.24.2 (BSD-3), su puente para Leaflet (ISC) y letras Noto Sans (OFL)
- Ideas tomadas de [Trail Sense](https://github.com/kylecorry31/Trail-Sense) y [OpenHikes](https://github.com/ZsomborRajki/OpenHikes), sin copiar su código

Pruebas: abrir `pruebas.html`.
