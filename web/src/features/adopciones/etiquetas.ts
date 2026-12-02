import type { Edad, EstadoAdopcion, Sexo, Tamano } from '@/types';

export const ETIQUETA_TAMANO: Record<Tamano, string> = {
  pequeno: 'Pequeño',
  mediano: 'Mediano',
  grande: 'Grande',
};

export const ETIQUETA_EDAD: Record<Edad, string> = {
  cachorro: 'Cachorro',
  adulto: 'Adulto',
  mayor: 'Mayor',
};

export const ETIQUETA_SEXO: Record<Sexo, string> = {
  hembra: 'Hembra',
  macho: 'Macho',
  desconocido: 'Desconocido',
};

export const ETIQUETA_ESTADO_ADOPCION: Record<Exclude<EstadoAdopcion, 'adoptado'>, string> = {
  disponible: 'Disponible',
  en_proceso: 'En proceso',
};
