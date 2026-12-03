/**
 * "Posibles avistamientos del mismo perrito".
 *
 * Un perro de la calle se mueve y no tiene GPS: nunca se sabe su ubicación
 * exacta, solo la zona donde se vio. La app NO decide que dos reportes son el
 * mismo perro; solo calcula qué tan parecidos son y lo muestra con un nivel.
 *
 * Todas las reglas están aquí como constantes para poder ajustarlas.
 */
import type { Sena } from '../schemas/comunes.js';

// ---------------------------------------------------------------------
// Reglas de puntaje (ajustables)
// ---------------------------------------------------------------------
//
// Filtro obligatorio (si no se cumple, el reporte se descarta):
//   - mismo color_pelo
//   - mismo tamano
//   - sexo no contradictorio (macho ≠ hembra), si DESCARTAR_SEXO_DISTINTO = true

/** Mismo sexo. Si alguno es "desconocido", no suma (ni descarta). Ver DESCARTAR_SEXO_DISTINTO. */
export const PUNTOS_SEXO = 1;

/** Por CADA seña particular en común (collar, cojea…). */
export const PUNTOS_POR_SENA = 2;

/** Misma zona, o zona vecina (centros a menos de DISTANCIA_ZONA_VECINA_KM). */
export const PUNTOS_ZONA = 1;

/**
 * Distancia máxima entre los CENTROS de dos zonas para considerarlas vecinas.
 * Con las zonas actuales: el Centro queda a ~0.75 km de todas (vecino),
 * las zonas en diagonal a ~1.06 km y las opuestas a ~1.5 km (no vecinas).
 */
export const DISTANCIA_ZONA_VECINA_KM = 1.0;

/** Visto con a lo más esta diferencia de días respecto al reporte base (antes o después). */
export const PUNTOS_FECHA = 1;
export const DIAS_FECHA_CERCANA = 30;

/**
 * true: un macho y una hembra se descartan (no pueden ser el mismo perro).
 * Si alguno es "desconocido", no aplica: ni suma ni descarta.
 * false: el sexo distinto solo no sumaría.
 */
export const DESCARTAR_SEXO_DISTINTO = true;

/** Puntos mínimos para que un reporte aparezca como posible avistamiento. */
export const UMBRAL_MINIMO = 2;

/** Nivel según los puntos (se revisa de arriba hacia abajo). */
export const NIVELES = [
  { minimo: 5, nivel: 'alto' },
  { minimo: 3, nivel: 'medio' },
  { minimo: UMBRAL_MINIMO, nivel: 'bajo' },
] as const;

/** Máximo de resultados que devuelve GET /api/reportes/:id/similares. */
export const LIMITE_SIMILARES = 30;

/**
 * Tope de candidatos (mismo color y tamaño) que se leen de la base para
 * calificarlos, empezando por los avistamientos más recientes. Evita leer
 * miles de filas si un color/tamaño se vuelve muy común.
 */
export const MAX_CANDIDATOS = 1000;

// ---------------------------------------------------------------------
// Cálculo
// ---------------------------------------------------------------------

export type NivelSimilitud = (typeof NIVELES)[number]['nivel'];

/** Nombres de lo que coincidió (además de cada seña en común, que va con su propio nombre). */
export type Coincidencia = 'sexo' | 'misma_zona' | 'zona_vecina' | 'fecha_cercana' | Sena;

/** Lo que necesita la comparación de cada reporte (de la vista v_reportes_publicos). */
export interface DatosComparables {
  sexo: string;
  senas: Sena[];
  zona_id: number;
  lat_centro: number;
  lng_centro: number;
  /** AAAA-MM-DD */
  fecha_avistamiento: string;
}

export interface ResultadoSimilitud {
  puntos: number;
  nivel: NivelSimilitud;
  coincidencias: Coincidencia[];
}

const RADIO_TIERRA_KM = 6371;

/** Distancia en km entre dos puntos (fórmula de haversine). */
export function distanciaKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const rad = (grados: number) => (grados * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLng = rad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * RADIO_TIERRA_KM * Math.asin(Math.sqrt(a));
}

/** Días de diferencia entre dos fechas AAAA-MM-DD (siempre positivo). */
function diasEntre(fechaA: string, fechaB: string) {
  const ms = Math.abs(Date.parse(`${fechaA}T00:00:00Z`) - Date.parse(`${fechaB}T00:00:00Z`));
  return Math.round(ms / 86_400_000);
}

function nivelDe(puntos: number): NivelSimilitud | null {
  return NIVELES.find((n) => puntos >= n.minimo)?.nivel ?? null;
}

/**
 * Compara un candidato contra el reporte base.
 * Supone que color_pelo y tamano YA coinciden (eso lo filtra la consulta SQL).
 * Devuelve null si se descarta o si no llega al UMBRAL_MINIMO.
 */
export function compararReportes(base: DatosComparables, otro: DatosComparables): ResultadoSimilitud | null {
  const coincidencias: Coincidencia[] = [];
  let puntos = 0;

  // Sexo: "desconocido" en cualquiera de los dos → ni suma ni descarta
  if (base.sexo !== 'desconocido' && otro.sexo !== 'desconocido') {
    if (base.sexo === otro.sexo) {
      puntos += PUNTOS_SEXO;
      coincidencias.push('sexo');
    } else if (DESCARTAR_SEXO_DISTINTO) {
      return null;
    }
  }

  // Señas particulares en común
  for (const sena of base.senas) {
    if (otro.senas.includes(sena)) {
      puntos += PUNTOS_POR_SENA;
      coincidencias.push(sena);
    }
  }

  // Zona igual o vecina (por distancia entre los centros de zona, nunca por ubicación exacta)
  if (base.zona_id === otro.zona_id) {
    puntos += PUNTOS_ZONA;
    coincidencias.push('misma_zona');
  } else if (
    distanciaKm(base.lat_centro, base.lng_centro, otro.lat_centro, otro.lng_centro) < DISTANCIA_ZONA_VECINA_KM
  ) {
    puntos += PUNTOS_ZONA;
    coincidencias.push('zona_vecina');
  }

  // Fecha cercana al avistamiento base
  if (diasEntre(base.fecha_avistamiento, otro.fecha_avistamiento) <= DIAS_FECHA_CERCANA) {
    puntos += PUNTOS_FECHA;
    coincidencias.push('fecha_cercana');
  }

  if (puntos < UMBRAL_MINIMO) return null;
  const nivel = nivelDe(puntos);
  return nivel ? { puntos, nivel, coincidencias } : null;
}
