# Sección: Explorar mapa

**Ruta:** `/mapa` · **Entrada:** `MapaPage.tsx` · **Responsable:** Brando

Como una Pokédex: muestra en qué **zona** se ha visto cada perrito, nunca el punto exacto, porque un perro de la calle se mueve y no tiene GPS. Varios reportes pueden ser del mismo perro; la app **no lo decide**, solo muestra los parecidos con un nivel de similitud.

👉 Reglas de privacidad y decisiones de diseño del mapa: [docs/MAPA.md](../../../docs/MAPA.md).

## Qué hace

### Vista general (mapa limpio)
- Una **huella por reporte aprobado**, en el centro de su zona, de color según su estado: naranja (necesita ayuda), azul (en seguimiento), verde (atendido). Sin círculos de zona.
- Las huellas de una misma zona se acomodan en anillos alrededor del centro. El corrimiento es **solo visual** (en píxeles); el marcador sigue en el centro de la zona.
- **Panel:** buscador por colonia o zona (filtra en el navegador, sin importar mayúsculas ni acentos), chips Todos / Necesita ayuda / En seguimiento / Atendido (filtran en la API con `?estado=`), contador "N reportes · ubicaciones aproximadas" y lista.
- Leyenda de estados y botones de zoom ("Acercar" / "Alejar").

### Al seleccionar un perrito (huella, lista o teclado)
- Se pide `GET /api/reportes/:id/similares` y **se ocultan las demás huellas**.
- La seleccionada se ve más grande, con aro y con el círculo punteado de su zona.
- Los posibles avistamientos salen en **morado**: claro (bajo), medio (medio) y oscuro (alto), cada uno con el círculo de su zona en el mismo tono. Tocar uno lo selecciona.
- El mapa se encuadra para que se vean todos (`fitBounds`).
- **Tarjeta:** foto, estado, "Visto hace…", descripción, características (pelo, tamaño, sexo, señas), zona aproximada, botón "Ver ficha" (`/reporte/:id`) y la sección **"Posibles avistamientos"** con leyenda de tonos y lista (zona, hace cuánto, nivel y qué coincidió). Tocar uno centra el mapa en él.
- Se cierra con la **X**, con **Esc** o tocando el **mapa vacío**, y vuelve la vista general.

### Estados y pantallas
- Skeleton mientras carga, error con "Reintentar", lista vacía con "Limpiar filtros". Las peticiones se cancelan con `AbortController`.
- **Escritorio:** lista a la izquierda y tarjeta flotante arriba a la derecha del mapa.
- **Celular (< 640 px):** el mapa ocupa la pantalla bajo el encabezado; la lista y la tarjeta van en una **hoja inferior deslizable** (mínima / media / completa). La atribución de OpenStreetMap pasa arriba a la derecha para que la hoja no la tape.
- **Teclado:** Tab llega a cada huella y Enter o Espacio la selecciona; la tarjeta recibe el foco y, al cerrarla, el foco vuelve al reporte en la lista.

## Archivos

| Archivo | Qué hace |
|---|---|
| `MapaPage.tsx` | Página: estado (filtros, selección), diseño escritorio/celular, encuadre, Esc y foco |
| `useReportesMapa.ts` | Carga todos los reportes (páginas de 100) con `?estado=` |
| `useDetalleReporte.ts` | Carga el perrito seleccionado (si no estaba en la lista) y sus similares |
| `CapaHuellas.tsx` | Huellas de la vista general |
| `CapaSeleccion.tsx` | Huella seleccionada, similares morados y círculos de zona |
| `PanelReportes.tsx` | Buscador, chips, contador y lista (variante lateral u hoja) |
| `TarjetaReporte.tsx` | Tarjeta del perrito y "Posibles avistamientos" (variante flotante u hoja) |
| `HojaInferior.tsx` | Hoja deslizable del celular |
| `LeyendaMapa.tsx` | Leyenda de estados |
| `ControlMapa.tsx` | Da acceso a la instancia de Leaflet y detecta el clic en el mapa vacío |
| `posiciones.ts` | Acomodo en anillos de las huellas de una zona (solo visual) |
| `usePantalla.ts` | Detecta celular y mide el encabezado |
| `constantes.ts` | Morados por nivel, tamaños, separación y zoom (los colores por estado están en `src/lib/estados.ts`) |
| `etiquetas.ts` | Texto de coincidencias (color, tamaño, sexo, señas, título y "hace cuánto" están en `src/lib/etiquetas.ts`) |

**Compartido** (en `src/components/mapa/`, también lo usa `/reportar`):

| Archivo | Qué hace |
|---|---|
| `constantes-mapa.ts` | Ciudad (centro, límites, zoom), mosaicos y atribución de OSM, `RADIO_ZONA_M = 320` |
| `MapaBase.tsx` | `MapContainer` con esas constantes; recibe `children` |
| `iconoHuella.ts` | `L.divIcon` de huella: color, tamaño, seleccionada (aro) y desplazamiento visual |
| `MarcadorHuella.tsx` | Marcador con huella usable con teclado (Enter/Espacio, `aria-label`, `aria-pressed`) |

## Cómo ajustar

| Quiero… | Cambia |
|---|---|
| Otro zoom inicial en `/mapa` | `ZOOM_VISTA_GENERAL` en `constantes.ts` |
| Huellas más grandes o más separadas | `TAMANO_HUELLA`, `SEPARACION_HUELLAS`, `SEPARACION_SELECCION` |
| Otros morados | `COLOR_SIMILITUD` |
| Agregar otra ciudad | Un objeto `Ciudad` en `components/mapa/constantes-mapa.ts` |
| Las reglas de similitud | En la API: `api/src/lib/similitud.ts` |

## Endpoints de la API

| | Método | Ruta | Para qué |
|---|---|---|---|
| ✅ | GET | `/api/reportes` | Reportes aprobados → `ReportePublico[]`. Se usan `?estado=`, `?limite=100` y `?pagina=` |
| ✅ | GET | `/api/reportes/:id` | Un reporte, cuando el seleccionado no está en la lista cargada |
| ✅ | GET | `/api/reportes/:id/similares` | Posibles avistamientos → `ReporteSimilar[]` |
| ⏳ | GET | `/api/zonas/resumen` | Conteo por zona; no se usa por ahora |

## Diseño de referencia

- [index.html](../../../../index.html), líneas **106-147** (`data-view="mapa"`).
- [css/styles.css](../../../../css/styles.css): Mapa **224-322**, celular **460-469**.
- [js/app.js](../../../../js/app.js): líneas **91-152**.

## Notas

- 🔒 **Nunca** mostrar ni enviar la ubicación exacta: todo se dibuja en el centro de la zona.
- 🔒 La atribución **"© OpenStreetMap"** es obligatoria y no se debe tapar.
- La tarjeta, la hoja y la leyenda usan `z-[1000]` **dentro** del contenedor del mapa (que tiene `z-0`), así quedan bajo el encabezado (`z-[1100]`) y el modal de adopciones (`z-[1200]`).
- Los estilos de estado (`src/lib/estados.ts`) y las etiquetas de reportes (`src/lib/etiquetas.ts`) se comparten con Inicio y Ficha. Adopciones mantiene sus propias etiquetas en `adopciones/etiquetas.ts` (textos distintos).
