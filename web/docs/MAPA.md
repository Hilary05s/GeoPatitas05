# El mapa (Leaflet + OpenStreetMap)

> Cómo está hecho el mapa y qué reglas sigue. Detalle de cada archivo en [src/features/mapa/README.md](../src/features/mapa/README.md).

## Dónde se usa

| Lugar | Para qué | Código |
|---|---|---|
| `/mapa` | Ver los reportes aprobados por zona, filtrar y ver posibles avistamientos del mismo perrito | `src/features/mapa/` ✅ |
| `/reportar` | Mini mapa para **elegir una zona** (no un punto) | `src/features/reportes/MapaSelectorZona.tsx` ✅ |

Los dos usan el **mapa base compartido** de `src/components/mapa/`:

| Archivo | Qué tiene |
|---|---|
| `constantes-mapa.ts` | Ciudad (centro, límites, zoom), mosaicos y atribución de OSM, radio de zona |
| `MapaBase.tsx` | `MapContainer` de react-leaflet ya configurado; recibe `children` |
| `iconoHuella.ts` | Ícono de huella (`L.divIcon`) |
| `MarcadorHuella.tsx` | Marcador con huella usable con teclado |

## 🔒 Regla principal: nunca la ubicación exacta

- La base **no guarda coordenadas de los reportes**: solo `zona_id`. Las únicas coordenadas son las del **centro de cada zona** (`zonas.lat_centro` y `zonas.lng_centro`). La API **rechaza** `lat`/`lng` al crear un reporte.
- Todo se dibuja en el **centro de la zona**. Los círculos dejan claro que la ubicación es aproximada.
- No se usa `navigator.geolocation`. Si algún día se usa para sugerir la zona más cercana, la coordenada **no se envía ni se guarda**.
- **Zoom máximo 16**, para no dar a entender una casa concreta.

## Mapa base

- **Mosaicos:** OpenStreetMap, `https://tile.openstreetmap.org/{z}/{x}/{y}.png`.
- **Atribución obligatoria:** `© OpenStreetMap` con enlace a `https://www.openstreetmap.org/copyright`. Es parte de la licencia y **no se puede quitar ni tapar**. En `/mapa`, en el celular, va arriba a la derecha porque la hoja inferior la taparía.
- **Ciudad:** por ahora solo Santiago Ixcuintla: centro `21.811, -105.209`, `maxBounds` alrededor de la ciudad, zoom de 13 a 16. Para agregar otra ciudad, se crea otro objeto `Ciudad` en `constantes-mapa.ts`.
- **Zoom inicial:** 14 en `/reportar` y 15 en `/mapa` (con 14 las huellas de zonas vecinas se enciman).
- **Uso justo de OSM:** los mosaicos públicos son para uso moderado. **No** se guardan en el service worker. Si el tráfico crece, se cambia de proveedor (MapTiler, Stadia, etc.) en `URL_MOSAICOS`.

## Zonas: círculos punteados

Cada zona es un `<Circle>` de **320 m** de radio (`RADIO_ZONA_M`) en su centro, con borde punteado. Los centros están a unos 700 m entre sí, así que no se enciman.

| Dónde | Cuándo se dibujan |
|---|---|
| `/reportar` | Siempre, las 5 zonas, en verde marca; tocar una la selecciona |
| `/mapa`, vista general | **Nunca**: el mapa se ve limpio, solo huellas |
| `/mapa`, perrito seleccionado | La zona del perrito (color de su estado) y la de cada posible avistamiento (morado de su nivel) |

**Por decidir:** ¿las zonas deberían ser polígonos reales de colonias? Sería más preciso, pero hay que dibujarlos y guardarlos.

## Huellas

- `L.divIcon` con el **SVG de la huella** del logo: círculo con borde blanco de 3 px y sombra, como `.pin` en `css/styles.css`. Evita además el problema de las imágenes del marcador por defecto de Leaflet con Vite.
- **Tamaño:** 40 px en `/mapa` (la seleccionada, 25 % más grande y con aro). Está por encima del mínimo de 24 px de WCAG 2.2, aunque abajo de los 44 px recomendados: es el compromiso para que quepan varias por zona.

### Colores

| Qué | Color |
|---|---|
| `necesita_ayuda` · Necesita ayuda | `ayuda-pin` `#E8863A` |
| `en_seguimiento` · En seguimiento | `seguimiento-pin` `#2F6B95` |
| `atendido` · Atendido | `atendido-pin` `#3E8E63` |
| Posible avistamiento, nivel **bajo** | `#A78BFA` |
| Posible avistamiento, nivel **medio** | `#7C3AED` |
| Posible avistamiento, nivel **alto** | `#4C1D95` |

Los de estado son tokens de `src/index.css`; los morados están en `COLOR_SIMILITUD` (`src/features/mapa/constantes.ts`).

### Varios reportes en la misma zona ✅ decidido

Todos los reportes de una zona comparten coordenadas. Se eligió **mostrar una huella por reporte acomodadas en anillos alrededor del centro** (1 al centro, 6 en el primer anillo, 12 en el segundo…), en el orden de sus ids.

- El **marcador** sigue exactamente en el centro de la zona; solo el **dibujo** se corre unos píxeles (`desplazamiento` en `iconoHuella.ts`). No se inventa ninguna coordenada.
- Como el corrimiento es en píxeles, se ve igual con cualquier zoom y nunca sugiere una calle.

## Posibles avistamientos del mismo perrito

Un perro de la calle se mueve: varios reportes pueden ser del mismo perro, pero no siempre se sabe. **La app no decide que son el mismo**: al seleccionar un perrito pide `GET /api/reportes/:id/similares` y muestra solo los reportes parecidos, en morado según su nivel (bajo, medio, alto), con qué coincidió cada uno. Las reglas de puntaje están en la API (`api/src/lib/similitud.ts`) y en [API.md](API.md).

## Interacción

- **Lista y mapa sincronizados:** tocar un reporte en la lista o su huella lo selecciona; el reporte seleccionado se marca en la lista.
- **Tarjeta propia** (no el `<Popup>` de Leaflet): arriba a la derecha en escritorio; en el celular, dentro de una **hoja inferior deslizable**.
- **Cerrar:** X, Esc o tocar el mapa vacío.
- **Chips de estado** (filtran en la API) y **buscador por zona** (filtra en el navegador).
- **Leyenda** de estados abajo a la derecha (oculta en el celular).
- **Teclado:** Tab llega a cada huella; Enter o Espacio la selecciona.
- **`/reportar`:** tocar un círculo o uno de los botones de zona guarda solo el `zona_id`.

## Otros detalles técnicos

- **Capas:** los controles de Leaflet usan `z-index: 1000`. El contenedor del mapa tiene `z-0` (contexto propio), así que todo lo de adentro (controles, tarjeta, hoja, leyenda) queda bajo el encabezado (`z-[1100]`) y el modal de adopciones (`z-[1200]`).
- **Altura:** escritorio 680 px; celular, el alto de la pantalla menos el encabezado (mínimo 420 px).
- **Tamaño del contenedor:** Leaflet no detecta solo cuando cambia; la página llama a `invalidateSize()`.
- **Carga diferida (pendiente):** cargar `/mapa` con `React.lazy` en `src/router.tsx` evitaría descargar Leaflet en la portada.
- **Datos:** `GET /api/zonas`, `GET /api/reportes`, `GET /api/reportes/:id` y `GET /api/reportes/:id/similares` (ver [API.md](API.md)). Las coordenadas que trae cada reporte son las del centro de su zona, nunca las del perrito.
