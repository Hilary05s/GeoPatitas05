# Sección: Inicio

**Ruta:** `/` · **Archivo:** `InicioPage.tsx` · **Responsable:** Brandon

## Qué hace

Portada de la plataforma (réplica de `data-view="inicio"` en el diseño):

1. **Hero:** etiqueta "Plataforma ciudadana · Santiago Ixcuintla", título, texto y botones "Explorar mapa" (`/mapa`) y "Reportar ahora" (`/reportar`). A la derecha, el espacio para la foto; en celular queda debajo y más bajo.
2. **Franja de cifras** (fondo café): perritos reportados, casos atendidos y reportes de esta semana.
3. **Cómo funciona en tres pasos:** Reporta → Aparece en el mapa → La comunidad actúa.
4. **Reportes recientes:** los 3 últimos reportes como carteles "SE BUSCA" que llevan a su ficha (`/reporte/:id`). Sin reportes, un mensaje con botón "Reportar ahora".
5. **Caja de aliados:** logos (o el nombre, si no tienen logo) de hasta 8 aliados y botón "Ver aliados". Sin aliados, el texto "¿Quieres apoyar? Conviértete en aliado".

## Archivos

| Archivo | Qué contiene |
|---|---|
| `InicioPage.tsx` | Arma la página con los bloques y las líneas dobles entre secciones |
| `Hero.tsx` | Portada con botones y espacio para la foto |
| `FranjaCifras.tsx` | Cifras de `GET /api/estadisticas` |
| `ComoFunciona.tsx` | Los tres pasos (texto fijo) |
| `ReportesRecientes.tsx` | `GET /api/reportes?limite=3` con `CartelSeBusca` |
| `CajaAliados.tsx` | `GET /api/aliados` |
| `useDatosApi.ts` | Hook de carga de cada bloque: `AbortController`, error y `reintentar()` |
| `AvisoError.tsx` | Mensaje de error con botón "Reintentar" |
| `estilos.ts` | Clases de botón (`.btn-*`), contenedor y título de sección |

Componentes y utilidades compartidas que usa:

- `src/components/CartelSeBusca.tsx`: cartel "SE BUSCA" de un reporte (también para Ficha).
- `src/lib/estados.ts`: texto y colores de cada estado del caso.
- `src/lib/etiquetas.ts`: `tituloReporte()` y `haceCuanto()`.

## Carga de datos

- Cifras, reportes recientes y aliados cargan **cada uno por separado**: si uno falla, los demás se muestran.
- Mientras cargan se ve un esqueleto con la forma final (sin saltos de diseño); si fallan, un mensaje con "Reintentar".
- Las peticiones se cancelan al salir de la página.

## Endpoints de la API

| | Método | Ruta | Para qué |
|---|---|---|---|
| ✅ | GET | `/api/estadisticas` | Cifras de la franja → `Estadisticas` |
| ✅ | GET | `/api/reportes?limite=3` | Los 3 reportes aprobados más recientes → `ReportePublico[]` |
| ✅ | GET | `/api/aliados` | Logos de la caja de aliados → `Aliado[]` |

Detalle en [docs/API.md](../../../docs/API.md).

## Diseño de referencia

- [index.html](../../../../index.html), líneas **48-104** (`data-view="inicio"`).
- [css/styles.css](../../../../css/styles.css): Inicio **171-193**, cartel "SE BUSCA" **195-222**, tipografía **98-105**, botones **107-126**.
- [js/app.js](../../../../js/app.js): `renderRecent()`, líneas **72-86**.

## Pendiente

- Foto real del hero: hoy es el espacio menta del diseño (`[Foto de perrito rescatado]`). Cuando haya foto, cambiarlo por un `<img>` con `alt` en `Hero.tsx`.
- Si otra sección necesita los mismos botones, mover `estilos.ts` a un componente `Boton` en `src/components/`.
