import { Link } from 'react-router';

export interface RespuestaCrearReporte {
  id: number;
  folio: string;
  estado_moderacion: string;
  foto_guardada: boolean;
  mensaje: string;
  aviso?: string;
}

interface ReporteEnviadoProps {
  respuesta: RespuestaCrearReporte;
  onNuevoReporte: () => void;
}

/**
 * Pantalla de confirmación tras enviar un reporte (POST /api/reportes → 201).
 * Referencia visual: index.html (líneas 210-220) y css/styles.css (.success-card).
 */
export function ReporteEnviado({ respuesta, onNuevoReporte }: ReporteEnviadoProps) {
  return (
    <section className="mx-auto max-w-2xl px-6 py-16 max-sm:px-4 max-sm:py-10">
      <div className="flex flex-col items-center gap-4 rounded-tarjeta bg-white p-10 text-center shadow-xs max-sm:p-6">
        <span
          aria-hidden="true"
          className="flex size-16 items-center justify-center rounded-full bg-menta text-marca"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-8"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </span>

        <h1 className="m-0 font-titulo text-[clamp(26px,4vw,36px)] leading-tight font-normal text-tinta">
          ¡Gracias! Tu reporte fue enviado
        </h1>

        <span className="rounded-full bg-kraft-pill px-4 py-1 text-sm font-bold text-tinta">
          Folio #{respuesta.folio}
        </span>

        <p className="m-0 max-w-md text-gris-2">
          El equipo lo revisará y después aparecerá en el mapa con ubicación aproximada.
        </p>

        {respuesta.aviso && (
          <p
            role="status"
            className="m-0 w-full rounded-boton border border-kraft-interior bg-kraft-suave px-4 py-3 text-sm text-sepia-texto"
          >
            {respuesta.aviso}
          </p>
        )}

        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <Link
            to="/mapa"
            className="inline-flex min-h-11 items-center justify-center rounded-boton bg-tinta px-6 py-2.5 text-[15px] font-bold text-white no-underline transition hover:bg-tinta-oscura hover:text-white"
          >
            Ver el mapa
          </Link>
          <button
            type="button"
            onClick={onNuevoReporte}
            className="inline-flex min-h-11 items-center justify-center rounded-boton border-2 border-linea bg-white px-6 py-2.5 text-[15px] font-bold text-tinta transition hover:bg-kraft-suave"
          >
            Hacer otro reporte
          </button>
        </div>
      </div>
    </section>
  );
}
