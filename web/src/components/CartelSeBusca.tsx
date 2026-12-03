import { Link } from 'react-router';

import type { EstadoCaso, Id } from '@/types';

/**
 * Texto y colores de la insignia de estado.
 * ⚠️ Temporal: es lo mismo que ESTILO_ESTADO de features/mapa/constantes.ts.
 * Cuando se mueva a src/lib/, importar de ahí y borrar esto.
 */
const INSIGNIA_ESTADO: Record<EstadoCaso, { etiqueta: string; clase: string }> = {
  necesita_ayuda: { etiqueta: 'Necesita ayuda', clase: 'bg-ayuda-fondo text-ayuda-texto' },
  en_seguimiento: { etiqueta: 'En seguimiento', clase: 'bg-seguimiento-fondo text-seguimiento-texto' },
  atendido: { etiqueta: 'Atendido', clase: 'bg-atendido-fondo text-atendido-texto' },
};

export interface CartelSeBuscaProps {
  /** Id del reporte: el cartel enlaza a /reporte/:id. */
  id: Id;
  /** Título ya armado: el nombre o "Perrito negro grande". */
  titulo: string;
  estado: EstadoCaso;
  /** Nombre de la zona aproximada, p. ej. "Centro". */
  zona: string;
  /** Texto ya armado: "Visto hoy", "Visto hace 3 días"… */
  haceCuanto: string;
  /** URL de la foto. Sin foto se muestra el espacio "[Foto]". */
  fotoUrl?: string | null;
}

/**
 * Cartel "SE BUSCA" de un reporte (estilo western). Todo el cartel es un enlace a su ficha.
 * Referencia visual: css/styles.css (.poster, líneas 195-222) y js/app.js (renderRecent).
 * Lo usan Inicio (reportes recientes) y, más adelante, Ficha.
 */
export function CartelSeBusca({ id, titulo, estado, zona, haceCuanto, fotoUrl }: CartelSeBuscaProps) {
  const insignia = INSIGNIA_ESTADO[estado];

  return (
    <Link
      to={`/reporte/${id}`}
      aria-label={`${titulo}. ${insignia.etiqueta}, ${haceCuanto.toLowerCase()}, zona ${zona}. Ver ficha`}
      className="flex rounded-[10px] border border-kraft bg-cartel bg-[radial-gradient(color-mix(in_srgb,var(--color-sepia)_10%,transparent)_1px,transparent_1px)] bg-[length:6px_6px] p-2 text-center text-tinta no-underline transition-shadow hover:text-tinta hover:shadow-[0_6px_18px_color-mix(in_srgb,var(--color-tinta)_12%,transparent)]"
    >
      <span className="flex min-w-0 flex-1 flex-col items-center gap-2.5 rounded-[6px] border border-kraft-interior px-[18px] pt-[18px] pb-5">
        <span className="font-cartel text-2xl leading-tight tracking-[1.5px] text-tinta">SE BUSCA</span>

        <hr className="m-0 w-full border-0 border-t-[3px] border-double border-kraft" />

        <span className="flex h-[170px] w-full items-center justify-center overflow-hidden rounded-[6px] border border-tinta bg-kraft-suave text-sm font-semibold text-sepia-texto">
          {fotoUrl ? (
            <img src={fotoUrl} alt="" loading="lazy" className="size-full object-cover" />
          ) : (
            <span aria-hidden="true">[Foto]</span>
          )}
        </span>

        <span className="flex w-full items-center justify-between gap-2">
          <span className={`rounded-full px-2.5 py-1 text-[13px] font-semibold whitespace-nowrap ${insignia.clase}`}>
            {insignia.etiqueta}
          </span>
          <span className="text-right text-sm text-sepia-texto">{haceCuanto}</span>
        </span>

        <span className="self-start text-left font-titulo text-xl leading-[1.1] break-words">{titulo}</span>
        <span className="self-start text-left text-sm text-sepia-texto">Visto en {zona} (aproximada)</span>
      </span>
    </Link>
  );
}
