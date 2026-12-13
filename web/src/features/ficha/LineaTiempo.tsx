import type { EstadoCaso, FechaHora, SeguimientoPublico } from '@/types';

import { fechaCorta } from './etiquetas';

const NIVEL_ESTADO: Record<EstadoCaso, number> = { necesita_ayuda: 0, en_seguimiento: 1, atendido: 2 };

interface LineaTiempoProps {
  estadoCaso: EstadoCaso;
  /** Cuándo se creó el reporte (paso "Reportado"). */
  creadoEn: FechaHora;
  /** null mientras carga. */
  seguimiento: SeguimientoPublico[] | null;
  error: string | null;
}

/** Fecha del último cambio hacia `estado`, si lo hubo. */
function fechaDe(seguimiento: SeguimientoPublico[], estado: EstadoCaso) {
  const cambios = seguimiento.filter((s) => s.estado_nuevo === estado);
  const ultimo = cambios[cambios.length - 1];
  return ultimo ? fechaCorta(ultimo.creado_en) : '';
}

/**
 * Seguimiento del caso: Reportado → En seguimiento → Atendido → Adoptado.
 * "Adoptado" no está en `estado_caso` (README de la sección): por ahora siempre aparece pendiente.
 */
export function LineaTiempo({ estadoCaso, creadoEn, seguimiento, error }: LineaTiempoProps) {
  const actual = NIVEL_ESTADO[estadoCaso];
  const cambios = seguimiento ?? [];

  const pasos = [
    { etiqueta: 'Reportado', nivel: 0, fecha: fechaCorta(creadoEn) },
    { etiqueta: 'En seguimiento', nivel: 1, fecha: fechaDe(cambios, 'en_seguimiento') },
    { etiqueta: 'Atendido', nivel: 2, fecha: fechaDe(cambios, 'atendido') },
    { etiqueta: 'Adoptado', nivel: 3, fecha: '' },
  ];

  const novedades = cambios.filter((s) => s.nota).reverse();

  return (
    <section aria-labelledby="titulo-seguimiento" className="flex flex-col gap-4">
      <h2 id="titulo-seguimiento" className="m-0 font-titulo text-2xl leading-tight font-normal text-tinta">
        Seguimiento del caso
      </h2>

      <ol className="m-0 flex list-none flex-col gap-4 p-0 sm:flex-row sm:gap-2">
        {pasos.map((paso, i) => {
          const estado = paso.nivel < actual ? 'hecho' : paso.nivel === actual ? 'actual' : 'pendiente';
          const clasePunto =
            estado === 'hecho'
              ? 'bg-atendido-pin text-white'
              : estado === 'actual'
                ? 'bg-accion text-accion-texto ring-4 ring-accion/30'
                : 'bg-kraft-suave text-sepia-texto';
          return (
            <li key={paso.etiqueta} className="flex min-w-0 flex-1 items-center gap-3 sm:flex-col sm:items-start">
              <div className="flex items-center gap-2 sm:w-full">
                <span
                  aria-hidden="true"
                  className={`flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${clasePunto}`}
                >
                  {estado === 'hecho' ? '✓' : i + 1}
                </span>
                {i < pasos.length - 1 && (
                  <span aria-hidden="true" className="hidden h-0.5 flex-1 bg-kraft sm:block" />
                )}
              </div>
              <div className="min-w-0">
                <p className="m-0 text-[15px] font-bold text-tinta">
                  {paso.etiqueta}
                  <span className="sr-only">
                    {estado === 'hecho' ? ' (completado)' : estado === 'actual' ? ' (paso actual)' : ' (pendiente)'}
                  </span>
                </p>
                {paso.fecha && <p className="m-0 text-sm text-sepia-texto">{paso.fecha}</p>}
              </div>
            </li>
          );
        })}
      </ol>

      {error && (
        <p role="alert" className="m-0 text-sm font-semibold text-peligro">
          {error}
        </p>
      )}

      {novedades.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="m-0 text-sm font-bold tracking-wide text-sepia-texto uppercase">Novedades del equipo</h3>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {novedades.map((n) => (
              <li key={n.id} className="rounded-boton bg-kraft-suave px-3.5 py-2.5 text-[15px] text-texto">
                <span className="mr-2 font-bold text-sepia-texto">{fechaCorta(n.creado_en)}</span>
                {n.nota}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
