import { Link } from 'react-router';

import type { Aliado } from '@/types';

import { AvisoError } from './AvisoError';
import { BOTON_OSCURO, CONTENEDOR } from './estilos';
import { useDatosApi } from './useDatosApi';

/** Cuántos aliados se muestran en la portada; el resto está en /aliados. */
const MAXIMO = 8;

/** Caja punteada con los logos de aliados (GET /api/aliados). index.html 95-103, styles.css .sponsor-box. */
export function CajaAliados() {
  const { datos, cargando, error, reintentar } = useDatosApi<Aliado[]>(
    '/aliados',
    undefined,
    'No se pudieron cargar los aliados.',
  );
  const aliados = datos ?? [];

  return (
    <section aria-labelledby="titulo-aliados" aria-busy={cargando} className={`${CONTENEDOR} pt-12 pb-14`}>
      <div className="flex flex-wrap items-center justify-between gap-5 rounded-[24px] border-2 border-dashed border-linea bg-white px-8 py-7 max-sm:px-5">
        <div className="flex min-w-0 flex-[1_1_340px] flex-col gap-3">
          <h2
            id="titulo-aliados"
            className="m-0 font-titulo text-[clamp(22px,2.6vw,28px)] leading-[1.2] font-normal text-tinta"
          >
            Veterinarias y negocios aliados
          </h2>

          {error ? (
            <div className="self-start">
              <AvisoError mensaje={error} onReintentar={reintentar} />
            </div>
          ) : !datos ? (
            <div aria-hidden="true" className="flex flex-wrap gap-3 motion-safe:animate-pulse">
              {Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="h-14 w-32 rounded-boton bg-kraft-suave" />
              ))}
            </div>
          ) : aliados.length > 0 ? (
            <ul className="m-0 flex list-none flex-wrap items-center gap-3 p-0">
              {aliados.slice(0, MAXIMO).map((aliado) => (
                <li key={aliado.id}>
                  <LogoAliado aliado={aliado} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="m-0 text-gris-2">
              ¿Quieres apoyar? Conviértete en aliado: tu veterinaria o negocio puede ayudar a los perritos de
              Santiago Ixcuintla.
            </p>
          )}
        </div>

        <Link to="/aliados" className={BOTON_OSCURO}>
          {datos && aliados.length === 0 ? 'Conviértete en aliado' : 'Ver aliados'}
        </Link>
      </div>
    </section>
  );
}

/** Logo del aliado; si no tiene, una etiqueta con su nombre. */
function LogoAliado({ aliado }: { aliado: Aliado }) {
  if (aliado.logo_url) {
    return (
      <span className="flex h-14 items-center rounded-boton border border-borde-suave bg-white px-3">
        <img
          src={aliado.logo_url}
          alt={aliado.nombre}
          title={aliado.nombre}
          loading="lazy"
          className="max-h-10 max-w-[120px] object-contain"
        />
      </span>
    );
  }
  return (
    <span className="flex h-14 items-center rounded-boton bg-crema px-4 text-sm font-bold text-sepia-texto">
      {aliado.nombre}
    </span>
  );
}
