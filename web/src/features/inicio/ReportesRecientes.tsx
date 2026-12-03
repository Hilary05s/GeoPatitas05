import { Link } from 'react-router';

import { CartelSeBusca } from '@/components/CartelSeBusca';
import { IconoHuella } from '@/layout/IconoHuella';
import { haceCuanto, tituloReporte } from '@/lib/etiquetas';
import type { ReportePublico } from '@/types';

import { AvisoError } from './AvisoError';
import { BOTON_CONTORNO, BOTON_PRIMARIO, CONTENEDOR, TITULO_SECCION } from './estilos';
import { useDatosApi } from './useDatosApi';

const CANTIDAD = 3;
const QUERY = { limite: CANTIDAD };

/** Los 3 reportes aprobados más recientes como carteles "SE BUSCA". index.html 85-91, app.js renderRecent. */
export function ReportesRecientes() {
  const { datos, cargando, error, reintentar } = useDatosApi<ReportePublico[]>(
    '/reportes',
    QUERY,
    'No se pudieron cargar los reportes recientes.',
  );

  return (
    <section aria-labelledby="titulo-recientes" aria-busy={cargando} className={`${CONTENEDOR} flex flex-col gap-6 py-12`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="titulo-recientes" className={TITULO_SECCION}>
          Reportes recientes
        </h2>
        <Link to="/mapa" className={BOTON_CONTORNO}>
          Ver todos en el mapa
        </Link>
      </div>

      {error ? (
        <AvisoError mensaje={error} onReintentar={reintentar} />
      ) : !datos ? (
        <ul className={REJILLA}>
          {Array.from({ length: CANTIDAD }, (_, i) => (
            <li key={i}>
              <CartelCargando />
            </li>
          ))}
        </ul>
      ) : datos.length === 0 ? (
        <SinReportes />
      ) : (
        <ul className={REJILLA}>
          {datos.map((reporte) => (
            <li key={reporte.id} className="flex">
              <CartelSeBusca
                id={reporte.id}
                titulo={tituloReporte(reporte)}
                estado={reporte.estado_caso}
                zona={reporte.zona}
                haceCuanto={haceCuanto(reporte.fecha_avistamiento)}
                fotoUrl={reporte.foto_url}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/**
 * 1 columna en celular y 3 iguales desde 768 px, ocupando todo el ancho.
 * minmax(0,1fr) deja que las columnas se encojan sin desbordar (sin scroll horizontal).
 */
const REJILLA = 'm-0 grid list-none grid-cols-1 gap-6 p-0 md:grid-cols-3 [&>li]:min-w-0 [&>li>a]:flex-1';

/** Esqueleto con la forma del cartel mientras carga. */
function CartelCargando() {
  return (
    <div aria-hidden="true" className="rounded-[10px] border border-kraft bg-cartel p-2">
      <div className="flex flex-col items-center gap-2.5 rounded-[6px] border border-kraft-interior px-[18px] pt-[18px] pb-5 motion-safe:animate-pulse">
        <div className="h-7 w-32 rounded bg-kraft-suave" />
        <div className="h-[3px] w-full bg-kraft-interior" />
        <div className="h-[170px] w-full rounded-[6px] bg-kraft-suave" />
        <div className="flex w-full justify-between">
          <div className="h-6 w-28 rounded-full bg-kraft-suave" />
          <div className="h-5 w-20 rounded bg-kraft-suave" />
        </div>
        <div className="h-6 w-3/4 self-start rounded bg-kraft-suave" />
        <div className="h-4 w-1/2 self-start rounded bg-kraft-suave" />
      </div>
    </div>
  );
}

function SinReportes() {
  return (
    <div className="flex flex-col items-center gap-3 rounded-tarjeta bg-white px-6 py-10 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-menta text-marca">
        <IconoHuella size={32} />
      </span>
      <p className="m-0 text-lg font-semibold text-tinta">Todavía no hay reportes publicados.</p>
      <p className="m-0 max-w-[460px] text-gris-2">
        ¿Viste un perrito que necesita ayuda? Tu reporte puede ser el primero en el mapa.
      </p>
      <Link to="/reportar" className={BOTON_PRIMARIO}>
        Reportar ahora
      </Link>
    </div>
  );
}
