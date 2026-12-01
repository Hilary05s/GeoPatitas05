import type { AdopcionPublica } from '@/types';

import { ETIQUETA_EDAD, ETIQUETA_ESTADO_ADOPCION, ETIQUETA_SEXO, ETIQUETA_TAMANO } from './etiquetas';

interface TarjetaAdopcionProps {
  adopcion: AdopcionPublica;
  onConocerMas: (adopcion: AdopcionPublica) => void;
}

/**
 * Cartel "SE BUSCA HOGAR" estilo western.
 * Referencia visual: css/styles.css (.poster, líneas 195-222) y js/app.js (renderDogs).
 */
export function TarjetaAdopcion({ adopcion, onConocerMas }: TarjetaAdopcionProps) {
  const metadatos = [
    ETIQUETA_EDAD[adopcion.edad],
    ETIQUETA_TAMANO[adopcion.tamano],
    ETIQUETA_SEXO[adopcion.sexo],
  ].join(' · ');

  return (
    <article className="flex rounded-[10px] border border-kraft bg-cartel bg-[radial-gradient(color-mix(in_srgb,var(--color-sepia)_10%,transparent)_1px,transparent_1px)] bg-[length:6px_6px] p-2 text-center text-tinta">
      <div className="flex flex-1 flex-col items-center gap-2.5 rounded-[6px] border border-kraft-interior px-[18px] pt-[18px] pb-5">
        <span className="font-cartel text-2xl leading-tight tracking-[1.5px] text-tinta">
          SE BUSCA HOGAR
        </span>

        <hr className="m-0 w-full border-0 border-t-[3px] border-double border-kraft" />

        <div className="relative flex h-[190px] w-full items-center justify-center overflow-hidden rounded-[6px] border border-tinta bg-kraft-suave text-sm font-semibold text-sepia-texto">
          {adopcion.foto_url ? (
            <img
              src={adopcion.foto_url}
              alt={`Foto de ${adopcion.nombre}`}
              loading="lazy"
              className="size-full object-cover"
            />
          ) : (
            <span>[Foto]</span>
          )}

          {adopcion.estado === 'en_proceso' && (
            <span className="absolute top-2 left-2 rounded-full bg-seguimiento-fondo px-2.5 py-1 text-xs font-bold text-seguimiento-texto">
              {ETIQUETA_ESTADO_ADOPCION[adopcion.estado]}
            </span>
          )}
        </div>

        <h2 className="m-0 font-titulo text-[28px] leading-[1.1] font-normal text-tinta">
          {adopcion.nombre}
        </h2>

        <span className="text-xs font-bold tracking-[1.2px] text-sepia-texto uppercase">
          {metadatos}
        </span>

        <p className="m-0 flex-1 text-[15px] text-texto">
          {adopcion.descripcion?.trim() || 'Sin descripción adicional por el momento.'}
        </p>

        <hr className="m-0 w-full border-0 border-t-[3px] border-double border-kraft" />

        <span className="text-xs font-bold tracking-[2px] text-sepia">
          RECOMPENSA: UN HOGAR
        </span>

        <button
          type="button"
          onClick={() => onConocerMas(adopcion)}
          className="inline-flex min-h-11 w-full items-center justify-center rounded-boton border-2 border-transparent bg-accion px-5 py-2.5 text-[15px] font-bold text-accion-texto transition hover:bg-accion-hover active:translate-y-px"
        >
          Conocer más
        </button>
      </div>
    </article>
  );
}
