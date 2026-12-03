import { ESTADOS, ESTILO_ESTADO } from '@/lib/estados';

/** Leyenda de colores por estado (abajo a la derecha; se oculta en el celular, como en el diseño). */
export function LeyendaMapa() {
  return (
    <div
      aria-label="Leyenda del mapa"
      className="pointer-events-none absolute right-4 bottom-8 z-[1000] flex flex-col gap-1.5 rounded-[14px] bg-white px-4 py-3 text-sm text-texto shadow-[0_2px_8px_rgba(0,0,0,0.12)] max-sm:hidden"
    >
      {ESTADOS.map((estado) => (
        <span key={estado} className="flex items-center gap-2">
          <i aria-hidden="true" className={`inline-block size-3 rounded-full ${ESTILO_ESTADO[estado].clasePunto}`} />
          {ESTILO_ESTADO[estado].etiqueta}
        </span>
      ))}
    </div>
  );
}
