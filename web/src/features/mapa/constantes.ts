import type { EstadoCaso, NivelSimilitud } from '@/types';

/**
 * Estilo de cada estado del caso. Los colores salen de los tokens de
 * src/index.css (ayuda = naranja, seguimiento = azul, atendido = verde).
 */
export const ESTILO_ESTADO: Record<
  EstadoCaso,
  { etiqueta: string; colorHuella: string; claseInsignia: string; clasePunto: string }
> = {
  necesita_ayuda: {
    etiqueta: 'Necesita ayuda',
    colorHuella: 'var(--color-ayuda-pin)',
    claseInsignia: 'bg-ayuda-fondo text-ayuda-texto',
    clasePunto: 'bg-ayuda-pin',
  },
  en_seguimiento: {
    etiqueta: 'En seguimiento',
    colorHuella: 'var(--color-seguimiento-pin)',
    claseInsignia: 'bg-seguimiento-fondo text-seguimiento-texto',
    clasePunto: 'bg-seguimiento-pin',
  },
  atendido: {
    etiqueta: 'Atendido',
    colorHuella: 'var(--color-atendido-pin)',
    claseInsignia: 'bg-atendido-fondo text-atendido-texto',
    clasePunto: 'bg-atendido-pin',
  },
};

/** Orden de los estados en chips y leyenda. */
export const ESTADOS: EstadoCaso[] = ['necesita_ayuda', 'en_seguimiento', 'atendido'];

/**
 * Zoom inicial de /mapa. Con 15, los centros de zona quedan a ~160 px entre sí
 * y caben las huellas de cada zona sin encimarse con las de la zona vecina
 * (con 14 quedan a ~80 px).
 */
export const ZOOM_VISTA_GENERAL = 15;

/** Diámetro de las huellas en la vista general, en px. */
export const TAMANO_HUELLA = 40;

/**
 * Distancia en px entre huellas de la misma zona (se acomodan en anillos
 * alrededor del centro). Un poco menor al diámetro: se tocan, pero no se tapan.
 */
export const SEPARACION_HUELLAS = 32;

// ---------- Perrito seleccionado y posibles avistamientos ----------

/**
 * Morado de las huellas "similares", según el nivel que da la API.
 * Más oscuro = más parecido. Todos con contraste suficiente para la huella blanca.
 */
export const COLOR_SIMILITUD: Record<NivelSimilitud, string> = {
  bajo: '#a78bfa',
  medio: '#7c3aed',
  alto: '#4c1d95',
};

export const ETIQUETA_NIVEL: Record<NivelSimilitud, string> = {
  bajo: 'Parecido bajo',
  medio: 'Parecido medio',
  alto: 'Parecido alto',
};

/** Orden de los niveles en la leyenda (de claro a oscuro). */
export const NIVELES: NivelSimilitud[] = ['bajo', 'medio', 'alto'];

/** Separación entre huellas al ver un perrito y sus similares (la seleccionada es más grande). */
export const SEPARACION_SELECCION = 38;

/** Zoom máximo al encuadrar la selección, y zoom al tocar un similar de la lista. */
export const ZOOM_ENFOQUE = 16;

/** Reportes por petición al cargar el mapa (máximo que acepta la API). */
export const REPORTES_POR_PAGINA = 100;

/** Tope de páginas por si la base crece mucho (10 × 100 = 1000 reportes). */
export const MAX_PAGINAS = 10;
