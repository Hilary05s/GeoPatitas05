import { Link } from 'react-router';

import { IconoHuella } from '@/layout/IconoHuella';

import { BOTON_GRANDE, BOTON_OSCURO, BOTON_PRIMARIO, CONTENEDOR } from './estilos';

/** Portada: texto + botones a la izquierda y foto a la derecha (debajo en celular). index.html 50-64. */
export function Hero() {
  return (
    <div className={`${CONTENEDOR} flex flex-wrap items-center gap-10 py-14 max-sm:py-8`}>
      <div className="flex min-w-0 flex-[1_1_440px] flex-col items-start gap-5">
        <span className="rounded-full bg-kraft-pill px-3 py-1.5 text-xs font-bold tracking-[1.5px] text-sepia-texto uppercase">
          Plataforma ciudadana · Santiago Ixcuintla
        </span>

        <h1 className="m-0 font-titulo text-[clamp(34px,5vw,46px)] leading-[1.14] font-normal text-tinta">
          Cada patita cuenta, cada reporte puede cambiar una vida
        </h1>

        <p className="m-0 max-w-[560px] text-lg leading-relaxed text-gris-2">
          GeoPatitas conecta a ciudadanos, rescatistas, veterinarias y familias adoptantes en un mapa para ayudar a
          los perritos en situación de calle.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <Link to="/mapa" className={`${BOTON_OSCURO} ${BOTON_GRANDE}`}>
            Explorar mapa
          </Link>
          <Link to="/reportar" className={`${BOTON_PRIMARIO} ${BOTON_GRANDE}`}>
            Reportar ahora
          </Link>
        </div>
      </div>

      {/* Espacio para la foto, igual que en el diseño. Cambiar por <img> cuando haya una foto real. */}
      <div
        aria-hidden="true"
        className="flex min-h-[340px] min-w-0 flex-[1_1_380px] flex-col items-center justify-center gap-2 rounded-tarjeta bg-menta text-sm font-semibold text-marca max-sm:min-h-[220px]"
      >
        <IconoHuella size={36} />
        <span>[Foto de perrito rescatado]</span>
      </div>
    </div>
  );
}
