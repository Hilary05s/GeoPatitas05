import type { EstadoCaso } from '@/types';

/**
 * Estilo de cada estado del caso. Los colores salen de los tokens de
 * src/index.css (ayuda = naranja, seguimiento = azul, atendido = verde).
 * Lo usan Mapa (huellas, leyenda, filtros), el cartel "SE BUSCA" y Ficha.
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
