import type { Estadisticas } from '@/types';

import { AvisoError } from './AvisoError';
import { CONTENEDOR } from './estilos';
import { useDatosApi } from './useDatosApi';

const CIFRAS: { clave: keyof Estadisticas; texto: string }[] = [
  { clave: 'perritos_reportados', texto: 'Perritos reportados' },
  { clave: 'casos_atendidos', texto: 'Casos atendidos' },
  { clave: 'reportes_semana', texto: 'Reportes esta semana' },
];

const formato = new Intl.NumberFormat('es-MX');

/** Franja café con las cifras (GET /api/estadisticas). index.html 66-72, styles.css .stats-band. */
export function FranjaCifras() {
  const { datos, cargando, error, reintentar } = useDatosApi<Estadisticas>(
    '/estadisticas',
    undefined,
    'No se pudieron cargar las cifras.',
  );

  return (
    <section aria-label="GeoPatitas en cifras" aria-busy={cargando} className="bg-tinta text-cartel">
      <div className={`${CONTENEDOR} py-9`}>
        {error ? (
          <AvisoError mensaje={error} onReintentar={reintentar} tono="oscuro" />
        ) : (
          <dl className="m-0 grid grid-cols-[repeat(auto-fit,minmax(min(200px,100%),1fr))] gap-6 text-center">
            {CIFRAS.map(({ clave, texto }) => (
              <div key={clave} className="flex flex-col-reverse gap-1">
                <dt className="text-base">{texto}</dt>
                <dd className="m-0 font-titulo text-[44px] leading-[1.1]">
                  {datos ? (
                    formato.format(datos[clave] ?? 0)
                  ) : (
                    <span className="mx-auto block h-12 w-20 rounded-lg bg-cartel/15 motion-safe:animate-pulse">
                      <span className="sr-only">Cargando…</span>
                    </span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}
