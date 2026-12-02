import { IconoHuella } from '@/layout/IconoHuella';
import type { EstadoCaso, Id, ReportePublico } from '@/types';

import { ESTADOS, ESTILO_ESTADO } from './constantes';
import { haceCuanto, tituloReporte } from './etiquetas';

interface PanelReportesProps {
  busqueda: string;
  onBusqueda: (texto: string) => void;
  estado: EstadoCaso | null;
  onEstado: (estado: EstadoCaso | null) => void;
  reportes: ReportePublico[];
  cargando: boolean;
  error: string | null;
  onReintentar: () => void;
  seleccionadoId: Id | null;
  onSeleccionar: (id: Id) => void;
}

const CLASE_CHIP =
  'inline-flex min-h-11 items-center rounded-full px-4 py-2.5 text-sm font-bold transition aria-pressed:bg-tinta aria-pressed:text-white';

/** Panel lateral: buscador por colonia, chips de estado, contador y lista de reportes. */
export function PanelReportes({
  busqueda,
  onBusqueda,
  estado,
  onEstado,
  reportes,
  cargando,
  error,
  onReintentar,
  seleccionadoId,
  onSeleccionar,
}: PanelReportesProps) {
  return (
    <aside aria-label="Reportes del mapa" className="flex min-w-0 flex-[1_1_320px] flex-col gap-4">
      <label className="flex flex-col gap-2 text-sm font-bold text-tinta">
        Buscar por colonia o zona
        <input
          type="search"
          value={busqueda}
          onChange={(evento) => onBusqueda(evento.target.value)}
          placeholder="Ej. Centro, Zona norte"
          className="min-h-11 rounded-boton border border-linea bg-white px-3.5 py-3 text-[15px] font-normal text-texto placeholder:text-gris"
        />
      </label>

      <div role="group" aria-label="Filtrar por estado" className="flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={estado === null}
          onClick={() => onEstado(null)}
          className={`${CLASE_CHIP} bg-white text-tinta`}
        >
          Todos
        </button>
        {ESTADOS.map((opcion) => (
          <button
            key={opcion}
            type="button"
            aria-pressed={estado === opcion}
            onClick={() => onEstado(opcion)}
            className={`${CLASE_CHIP} ${ESTILO_ESTADO[opcion].claseInsignia}`}
          >
            {ESTILO_ESTADO[opcion].etiqueta}
          </button>
        ))}
      </div>

      <p aria-live="polite" className="m-0 text-sm text-gris-2">
        {cargando
          ? 'Cargando reportes…'
          : `${reportes.length} ${reportes.length === 1 ? 'reporte' : 'reportes'} · ubicaciones aproximadas`}
      </p>

      {error && !cargando && (
        <div role="alert" className="flex flex-col items-start gap-3 rounded-tarjeta bg-white p-4">
          <p className="m-0 text-sm font-semibold text-peligro">{error}</p>
          <button
            type="button"
            onClick={onReintentar}
            className="inline-flex min-h-11 items-center rounded-boton bg-accion px-4 py-2 text-sm font-bold text-accion-texto transition hover:bg-accion-hover"
          >
            Reintentar
          </button>
        </div>
      )}

      {!cargando && !error && (
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {reportes.map((reporte) => (
            <li key={reporte.id}>
              <ElementoReporte
                reporte={reporte}
                seleccionado={reporte.id === seleccionadoId}
                onSeleccionar={() => onSeleccionar(reporte.id)}
              />
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}

interface ElementoReporteProps {
  reporte: ReportePublico;
  seleccionado: boolean;
  onSeleccionar: () => void;
}

function ElementoReporte({ reporte, seleccionado, onSeleccionar }: ElementoReporteProps) {
  const estilo = ESTILO_ESTADO[reporte.estado_caso];
  return (
    <button
      type="button"
      onClick={onSeleccionar}
      aria-current={seleccionado ? 'true' : undefined}
      className="flex w-full items-center gap-3.5 rounded-2xl border-2 border-transparent bg-white p-3 text-left transition hover:border-borde-suave aria-[current=true]:border-marca"
    >
      <span className="flex size-[72px] flex-none items-center justify-center overflow-hidden rounded-xl bg-menta text-marca">
        {reporte.foto_url ? (
          <img src={reporte.foto_url} alt="" loading="lazy" className="size-full object-cover" />
        ) : (
          <IconoHuella size={28} />
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="flex items-center justify-between gap-2 text-xs text-gris">
          <span className={`rounded-full px-2.5 py-1 font-bold whitespace-nowrap ${estilo.claseInsignia}`}>
            {estilo.etiqueta}
          </span>
          <span className="text-right">{haceCuanto(reporte.fecha_avistamiento)}</span>
        </span>
        <span className="truncate text-[15px] font-bold text-texto">{tituloReporte(reporte)}</span>
        <span className="text-[13px] text-gris">{reporte.zona} (aproximada)</span>
      </span>
    </button>
  );
}
