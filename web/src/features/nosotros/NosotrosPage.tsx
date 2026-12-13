import { Link } from 'react-router';

import { IconoHuella } from '@/layout/IconoHuella';

import { EQUIPO } from './equipo';

/**
 * BORRADOR: confirmar estos textos con el equipo antes de publicar.
 * (El diseño original los deja como "[Texto por definir]".)
 */
const PRINCIPIOS = [
  {
    titulo: 'Misión',
    texto:
      'Facilitar que cualquier persona de Santiago Ixcuintla pueda reportar a un perrito en situación de calle y que su caso reciba seguimiento.',
  },
  {
    titulo: 'Visión',
    texto: 'Una comunidad donde ningún perrito pase desapercibido y cada caso encuentre a quien pueda ayudar.',
  },
  {
    titulo: 'Objetivo',
    texto:
      'Conectar a ciudadanía, rescatistas, veterinarias y familias adoptantes mediante un mapa claro, moderado y que protege la privacidad.',
  },
];

const BOTON_PRIMARIO =
  'inline-flex min-h-12 items-center justify-center rounded-boton border-2 border-transparent bg-accion px-6 py-3 text-base font-bold text-accion-texto no-underline transition hover:bg-accion-hover hover:text-accion-texto active:translate-y-px';

const CONTENEDOR = 'mx-auto w-full max-w-sitio px-6 max-sm:px-4';
const TITULO_SECCION =
  'm-0 font-titulo text-[clamp(26px,3.4vw,36px)] leading-[1.2] font-normal text-tinta';

/** Página: Nosotros (/nosotros). Contenido estático: no usa la API. */
export function NosotrosPage() {
  return (
    <>
      <section aria-labelledby="titulo-nosotros" className={`${CONTENEDOR} flex flex-wrap items-center gap-10 py-14 max-sm:py-8`}>
        <div className="flex min-w-0 flex-[1_1_440px] flex-col items-start gap-5">
          <h1
            id="titulo-nosotros"
            className="m-0 font-titulo text-[clamp(34px,5vw,46px)] leading-[1.14] font-normal text-tinta"
          >
            Tecnología al servicio de las patitas
          </h1>
          <p className="m-0 max-w-[560px] text-lg leading-relaxed text-gris-2">
            GeoPatitas es una iniciativa ciudadana que usa un mapa interactivo para visibilizar y apoyar a los
            perritos en situación de calle de Santiago Ixcuintla, Nayarit.
          </p>
        </div>

        {/* Espacio de foto, igual que en Inicio. Cambiar por <img> cuando haya una foto real. */}
        <div
          aria-hidden="true"
          className="flex min-h-[320px] min-w-0 flex-[1_1_380px] flex-col items-center justify-center gap-2 rounded-tarjeta bg-menta text-sm font-semibold text-marca max-sm:min-h-[220px]"
        >
          <IconoHuella size={36} />
          <span>[Foto de rescate]</span>
        </div>
      </section>

      <section aria-label="Misión, visión y objetivo" className={`${CONTENEDOR} pb-12`}>
        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-5 p-0">
          {PRINCIPIOS.map((p) => (
            <li key={p.titulo} className="flex flex-col gap-3 rounded-tarjeta border border-borde-suave bg-white p-6">
              <span className="flex size-11 items-center justify-center rounded-full bg-menta text-marca">
                <IconoHuella size={22} />
              </span>
              <h2 className="m-0 font-titulo text-2xl leading-tight font-normal text-tinta">{p.titulo}</h2>
              <p className="m-0 text-gris-2">{p.texto}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="titulo-equipo" className={`${CONTENEDOR} pb-12`}>
        <h2 id="titulo-equipo" className={`${TITULO_SECCION} mb-6`}>
          Nuestro equipo
        </h2>
        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-5 p-0">
          {EQUIPO.map((persona, i) => (
            <li
              key={`${persona.nombre}-${i}`}
              className="flex flex-col items-center gap-3 rounded-tarjeta border border-borde-suave bg-white p-5 text-center"
            >
              <span className="flex size-24 items-center justify-center overflow-hidden rounded-full bg-menta text-marca">
                {persona.fotoUrl ? (
                  <img
                    src={persona.fotoUrl}
                    alt={`Foto de ${persona.nombre}`}
                    loading="lazy"
                    className="size-full object-cover"
                  />
                ) : (
                  <IconoHuella size={34} />
                )}
              </span>
              <div>
                <p className="m-0 font-bold text-tinta">{persona.nombre}</p>
                <p className="m-0 text-sm text-sepia-texto">{persona.rol}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="titulo-aliarse" className={`${CONTENEDOR} pb-14`}>
        <div className="flex flex-wrap items-center justify-between gap-5 rounded-[24px] bg-tinta px-8 py-8 max-sm:px-5">
          <div className="flex min-w-0 flex-[1_1_340px] flex-col gap-2">
            <h2 id="titulo-aliarse" className="m-0 font-titulo text-[clamp(22px,2.6vw,28px)] leading-[1.2] font-normal text-white">
              Organizaciones, veterinarias y aliados
            </h2>
            <p className="m-0 text-pie-texto">
              Súmate para atender casos, dar seguimiento y ayudar a más perritos en tu zona.
            </p>
          </div>
          <Link to="/aliados" className={BOTON_PRIMARIO}>
            Quiero ser aliado
          </Link>
        </div>
      </section>
    </>
  );
}
