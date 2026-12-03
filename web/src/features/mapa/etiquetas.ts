import { ETIQUETA_SENA } from '@/lib/etiquetas';
import type { CoincidenciaSimilitud } from '@/types';

// Las etiquetas compartidas (color, tamaño, sexo, señas, título y "hace cuánto")
// están en src/lib/etiquetas.ts. Aquí queda solo lo propio del mapa.

/** Qué coincidió con el perrito seleccionado ("mismo sexo", "collar", "zona vecina"…). */
export function textoCoincidencia(coincidencia: CoincidenciaSimilitud) {
  switch (coincidencia) {
    case 'sexo':
      return 'mismo sexo';
    case 'misma_zona':
      return 'misma zona';
    case 'zona_vecina':
      return 'zona vecina';
    case 'fecha_cercana':
      return 'fechas cercanas';
    default:
      return ETIQUETA_SENA[coincidencia].toLowerCase();
  }
}
