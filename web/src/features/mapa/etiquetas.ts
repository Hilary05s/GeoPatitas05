import type { CoincidenciaSimilitud, ColorPelo, Fecha, ReportePublico, Sena, Sexo, Tamano } from '@/types';

export const ETIQUETA_COLOR_PELO: Record<ColorPelo, string> = {
  negro: 'negro',
  blanco: 'blanco',
  cafe: 'café',
  gris: 'gris',
  dorado: 'dorado',
  manchado: 'manchado',
  otro: 'de otro color',
};

export const ETIQUETA_TAMANO: Record<Tamano, string> = {
  pequeno: 'pequeño',
  mediano: 'mediano',
  grande: 'grande',
};

export const ETIQUETA_SEXO: Record<Sexo, string> = {
  hembra: 'Hembra',
  macho: 'Macho',
  desconocido: 'Sexo desconocido',
};

export const ETIQUETA_SENA: Record<Sena, string> = {
  collar: 'Collar',
  cojea: 'Cojea',
  mancha_visible: 'Mancha visible',
  oreja_caida: 'Oreja caída',
  sin_cola: 'Sin cola',
  herida_visible: 'Herida visible',
  ropa: 'Ropa',
  otra: 'Otra seña',
};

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

/** Título corto: el nombre si lo tiene; si no, "Perrito negro grande". */
export function tituloReporte(reporte: Pick<ReportePublico, 'nombre' | 'color_pelo' | 'tamano' | 'es_cachorro'>) {
  if (reporte.nombre) return reporte.nombre;
  const quien = reporte.es_cachorro ? 'Cachorro' : 'Perrito';
  const color = reporte.color_pelo ? ` ${ETIQUETA_COLOR_PELO[reporte.color_pelo]}` : '';
  return `${quien}${color} ${ETIQUETA_TAMANO[reporte.tamano]}`;
}

/** "Visto hoy", "Visto ayer", "Visto hace 3 días", "… 2 semanas", "… 4 meses". */
export function haceCuanto(fecha: Fecha) {
  const [anio, mes, dia] = fecha.slice(0, 10).split('-').map(Number);
  const visto = new Date(anio ?? 0, (mes ?? 1) - 1, dia ?? 1);
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const dias = Math.max(0, Math.round((hoy.getTime() - visto.getTime()) / 86_400_000));

  if (dias === 0) return 'Visto hoy';
  if (dias === 1) return 'Visto ayer';
  if (dias < 14) return `Visto hace ${dias} días`;
  if (dias < 60) return `Visto hace ${Math.round(dias / 7)} semanas`;
  const meses = Math.round(dias / 30);
  return meses < 12 ? `Visto hace ${meses} meses` : 'Visto hace más de un año';
}
