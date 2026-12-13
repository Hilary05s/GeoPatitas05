import type { Salud } from '@/types';

/** Texto del estado de salud aparente y si debe resaltarse como urgente. */
export const ESTILO_SALUD: Record<Salud, { texto: string; urgente: boolean }> = {
  sano: { texto: 'Parece sano', urgente: false },
  desnutrido: { texto: 'Parece desnutrido', urgente: true },
  herido: { texto: 'Parece herido', urgente: true },
  enfermo: { texto: 'Parece enfermo', urgente: true },
  en_peligro: { texto: 'Está en peligro', urgente: true },
};

/** "12 nov 2026" a partir de una fecha ISO. */
export function fechaCorta(iso: string) {
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return '';
  return fecha.toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' });
}
