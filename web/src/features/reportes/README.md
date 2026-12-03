# Sección: Reportar un perrito

**Ruta:** `/reportar` · **Archivo:** `ReportarPage.tsx` · **Responsable:** Hilary

## Qué hace

Formulario para que cualquier persona reporte un perrito **sin crear cuenta**:

- **Foto opcional:** "Elegir imagen" o "Tomar foto" (`capture="environment"` en el celular). El navegador valida formato/peso y limpia EXIF/GPS con `<canvas>` antes de enviarla (`limpiarFoto.ts`).
- **Campos para posibles avistamientos:**
  - **Color de pelo (`color_pelo`, obligatorio):** selector visual con las 7 opciones (`negro`, `blanco`, `cafe`, `gris`, `dorado`, `manchado`, `otro`).
  - **Tamaño (`tamano`, obligatorio):** `pequeno`, `mediano` (por defecto) o `grande`.
  - **Sexo (`sexo`, opcional):** `hembra`, `macho` o `desconocido` ("No sé", por defecto).
  - **Señas particulares (`senas`, opcional, múltiple):** `collar`, `cojea`, `mancha_visible`, `oreja_caida`, `sin_cola`, `herida_visible`, `ropa`, `otra`.
- **Otros campos:** detalle libre del color (`color`, opcional, ej. *"café con patas blancas"*), nombre (opcional), raza aproximada (opcional), estado de salud aparente (`salud`), fecha del avistamiento (`fecha_avistamiento`), casilla **Es cachorro** (`es_cachorro`), descripción (`descripcion`, opcional) y contacto (`contacto`, opcional y **privado, no se publica**).
- **Ubicación aproximada (`MapaSelectorZona.tsx`):** a la derecha, un mini mapa (usando `src/components/mapa/MapaBase.tsx`) y botones accesibles para **elegir una zona** (`zona_id`, nunca coordenadas exactas ni domicilios), sincronizados con el selector del formulario.
- **Al enviar (`ReporteEnviado.tsx`):** pantalla *"¡Gracias! Tu reporte fue enviado"* con el número de folio, aviso opcional si la foto no se guardó y los botones **"Ver el mapa"** y **"Hacer otro reporte"**. El reporte queda **pendiente de moderación**.

## Tecnologías

React + TypeScript, Tailwind (tokens de `src/index.css`), `src/lib/etiquetas.ts`, `src/components/mapa/` (Leaflet + OpenStreetMap; ver [docs/MAPA.md](../../../docs/MAPA.md)) y `src/lib/api.ts`:

- **Sin foto:** `api.post('/reportes', objeto)` envía JSON con `senas` como arreglo (`string[]`).
- **Con foto:** `api.post('/reportes', formData)` envía `multipart/form-data` con el campo `foto` y repite `formData.append('senas', sena)` por cada seña marcada.

## Endpoints de la API

| | Método | Ruta | Para qué |
|---|---|---|---|
| ✅ | GET | `/api/zonas` | Zonas activas para elegir → `Zona[]` |
| ✅ | POST | `/api/reportes` | Crear el reporte, **con la foto en el mismo envío** (`multipart/form-data`, campo `foto`) o sin foto (JSON). Queda `pendiente` → `{ id, folio, estado_moderacion, foto_guardada, mensaje, aviso? }` |

Detalle completo de campos, límites y errores: [docs/API.md → POST /api/reportes](../../../docs/API.md).

## Diseño de referencia

- [index.html](../../../../index.html), líneas **149-221** (`data-view="reportar"`).
- [css/styles.css](../../../../css/styles.css): Formularios **324-364** (`.field`, `.radio-pill`, `.photo-drop`, `.zone-btn`, `.success-card`).
- [js/app.js](../../../../js/app.js): `renderZones()`, `onSubmitReport()` y `resetReport()`, líneas **189-236**.

## Notas

- Las opciones del formulario coinciden con los ENUM de `src/types/comunes.ts` y reutilizan las etiquetas de `src/lib/etiquetas.ts`:
  - Color de pelo: `negro | blanco | cafe | gris | dorado | manchado | otro`.
  - Tamaño: `pequeno | mediano | grande`.
  - Sexo: `hembra | macho | desconocido`.
  - Señas: `collar | cojea | mancha_visible | oreja_caida | sin_cola | herida_visible | ropa | otra`.
  - Salud: `sano | herido | enfermo | desnutrido | en_peligro`.
  - `es_cachorro` se maneja como casilla independiente (`0` / `1`).
- **Foto:**
  - Formatos JPG, PNG o WebP, de máximo 5 MB (`accept="image/jpeg,image/png,image/webp"`).
  - **HEIC no se acepta** (responde `415`). Safari en iPhone lo convierte a JPEG al subir.
- 🔒 **Privacidad:** tanto el frontend (`limpiarFoto.ts`) como la API eliminan los datos GPS/EXIF de la foto antes de guardarla. Nunca se piden ni envían domicilios ni coordenadas exactas: solo `zona_id`.
- Si la respuesta trae `aviso` (por ejemplo, si Cloudinary no está configurado y se guardó sin foto), se muestra en la pantalla de confirmación.
- Errores `400` con `campos` (incluido `color_pelo`) se muestran junto a cada campo correspondiente del formulario.
