import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router';

import { IconoHuella } from '@/layout/IconoHuella';
import { ESTILO_ESTADO } from '@/lib/estados';
import { ETIQUETA_COLOR_PELO, ETIQUETA_SENA, ETIQUETA_SEXO, ETIQUETA_TAMANO, haceCuanto, tituloReporte } from '@/lib/etiquetas';
import type { ReportePublico } from '@/types';

import { BOTON_CONTORNO, BOTON_OSCURO, BOTON_PRIMARIO, CONTENEDOR } from './estilos';
import { ESTILO_SALUD } from './etiquetas';
import { LineaTiempo } from './LineaTiempo';
import { ModalAviso } from './ModalAviso';
import { useFicha } from './useFicha';

/** "142" → 142; cualquier otra cosa → null (la ficha muestra "no encontrado"). */
function leerId(texto: string | undefined) {
  return texto && /^\d+$/.test(texto) ? Number(texto) : null;
}

/**
 * Página: Ficha de un reporte (/reporte/:id) con estilo de cartel.
 * Datos: GET /api/reportes/:id y GET /api/reportes/:id/seguimiento.
 * Privacidad: solo muestra zona aproximada; nunca contacto ni coordenadas.
 */
export function FichaPage() {
  const { id: idTexto } = useParams();
  const id = leerId(idTexto);
  const { reporte, noEncontrado, errorReporte, seguimiento, errorSeguimiento, reintentar } = useFicha(id);
  const [aviso, setAviso] = useState<'ayuda' | 'atendido' | null>(null);

  useEffect(() => {
    document.title = reporte ? `${tituloReporte(reporte)} · GeoPatitas` : 'Ficha del reporte · GeoPatitas';
  }, [reporte]);

  return (
    <div className={`${CONTENEDOR} flex flex-col gap-6 py-8 max-sm:py-5`}>
      <Link to="/mapa" className="inline-flex min-h-11 items-center gap-1 self-start text-[15px] font-bold text-marca">
        <span aria-hidden="true">←</span> Volver al mapa
      </Link>

      {noEncontrado ? (
        <Mensaje
          titulo="No encontramos este reporte"
          texto="Puede que ya no esté disponible o que el enlace esté incompleto."
          accion={
            <Link to="/mapa" className={BOTON_OSCURO}>
              Ir al mapa
            </Link>
          }
        />
      ) : errorReporte ? (
        <Mensaje
          titulo="No se pudo cargar la ficha"
          texto={errorReporte}
          accion={
            <button type="button" onClick={reintentar} className={BOTON_PRIMARIO}>
              Reintentar
            </button>
          }
        />
      ) : !reporte ? (
        <Esqueleto />
      ) : (
        <>
          <Cartel reporte={reporte} onAviso={setAviso} />
          <section className="rounded-tarjeta border border-kraft bg-white p-6 max-sm:p-4">
            <LineaTiempo
              estadoCaso={reporte.estado_caso}
              creadoEn={reporte.creado_en}
              seguimiento={seguimiento}
              error={errorSeguimiento}
            />
          </section>
        </>
      )}

      {aviso && id !== null && <ModalAviso tipo={aviso} reporteId={id} onCerrar={() => setAviso(null)} />}
    </div>
  );
}

function Cartel({ reporte, onAviso }: { reporte: ReportePublico; onAviso: (tipo: 'ayuda' | 'atendido') => void }) {
  const [aviso, setAviso] = useState<string | null>(null);
  const insignia = ESTILO_ESTADO[reporte.estado_caso];
  const titulo = tituloReporte(reporte);
  const salud = ESTILO_SALUD[reporte.salud];
  const colorTexto = [reporte.color_pelo ? ETIQUETA_COLOR_PELO[reporte.color_pelo] : null, reporte.color]
    .filter((t, i, todos): t is string => !!t && todos.indexOf(t) === i)
    .join(' · ');

  async function compartir() {
    const url = window.location.href;
    const texto = `${titulo}: ${insignia.etiqueta}. Zona aproximada: ${reporte.zona}.`;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${titulo} · GeoPatitas`, text: texto, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setAviso('Enlace copiado');
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return; // la persona canceló
      setAviso('No se pudo compartir. Copia el enlace de la barra de direcciones.');
    }
  }

  const datos: [string, string][] = [
    ['Tamaño', `${ETIQUETA_TAMANO[reporte.tamano]}${reporte.es_cachorro ? ' (cachorro)' : ''}`],
    ['Sexo', ETIQUETA_SEXO[reporte.sexo]],
    ['Color', colorTexto || 'Sin indicar'],
    ['Raza aproximada', reporte.raza_aprox ?? 'Sin indicar'],
    ['Zona aproximada', reporte.zona],
    ['Último reporte', haceCuanto(reporte.fecha_avistamiento)],
  ];

  return (
    <article
      aria-labelledby="titulo-ficha"
      className="flex flex-wrap gap-8 rounded-[10px] border border-kraft bg-cartel bg-[radial-gradient(color-mix(in_srgb,var(--color-sepia)_10%,transparent)_1px,transparent_1px)] bg-[length:6px_6px] p-3 max-sm:gap-5"
    >
      <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-3 rounded-[6px] border border-kraft-interior p-4">
        <div className="relative flex min-h-[320px] items-center justify-center overflow-hidden rounded-[6px] border border-tinta bg-kraft-suave text-sm font-semibold text-sepia-texto">
          {reporte.foto_url ? (
            <img src={reporte.foto_url} alt={`Foto de ${titulo}`} className="size-full max-h-[520px] object-cover" />
          ) : (
            <span className="flex flex-col items-center gap-2">
              <IconoHuella size={36} />
              Sin foto
            </span>
          )}
          <span
            className={`absolute top-3 left-3 rounded-full px-3 py-1 text-[13px] font-semibold ${insignia.claseInsignia}`}
          >
            {insignia.etiqueta}
          </span>
        </div>
      </div>

      <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-4 py-2 pr-3 max-sm:pr-0">
        {reporte.estado_caso === 'necesita_ayuda' ? (
          <p className="m-0 font-cartel text-3xl leading-tight tracking-[1.5px] text-tinta">SE BUSCA AYUDA</p>
        ) : (
          <p className="m-0 font-titulo text-xl text-sepia-texto">
            {reporte.estado_caso === 'atendido' ? 'Caso atendido' : 'Caso en seguimiento'}
          </p>
        )}
        <p className="m-0 text-sm font-semibold text-sepia-texto">Reporte #{reporte.folio}</p>
        <h1
          id="titulo-ficha"
          className="m-0 font-titulo text-[clamp(30px,4vw,40px)] leading-[1.1] font-normal break-words text-tinta"
        >
          {titulo}
        </h1>

        <div
          className={`rounded-boton px-4 py-3 text-[15px] font-semibold ${
            salud.urgente ? 'bg-ayuda-fondo text-ayuda-texto' : 'bg-atendido-fondo text-atendido-texto'
          }`}
        >
          Estado de salud aparente: {salud.texto.toLowerCase()}
          {salud.urgente && '. Conviene que lo vea un veterinario.'}
        </div>

        <dl className="m-0 grid grid-cols-2 gap-3 max-sm:grid-cols-1">
          {datos.map(([etiqueta, valor]) => (
            <div key={etiqueta} className="rounded-boton bg-white px-3.5 py-2.5">
              <dt className="text-xs font-bold tracking-wide text-sepia-texto uppercase">{etiqueta}</dt>
              <dd className="m-0 mt-0.5 font-semibold text-texto">{valor}</dd>
            </div>
          ))}
        </dl>

        {(reporte.senas.length > 0 || reporte.descripcion) && (
          <div className="flex flex-col gap-2 rounded-boton bg-white px-3.5 py-3">
            <h2 className="m-0 text-xs font-bold tracking-wide text-sepia-texto uppercase">
              Características particulares
            </h2>
            {reporte.senas.length > 0 && (
              <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                {reporte.senas.map((sena) => (
                  <li key={sena} className="rounded-full bg-kraft-pill px-3 py-1 text-sm font-semibold text-sepia-texto">
                    {ETIQUETA_SENA[sena]}
                  </li>
                ))}
              </ul>
            )}
            {reporte.descripcion && <p className="m-0 text-[15px] break-words text-texto">{reporte.descripcion}</p>}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button type="button" onClick={() => onAviso('ayuda')} className={BOTON_PRIMARIO}>
            Quiero ayudar
          </button>
          <button type="button" onClick={() => void compartir()} className={BOTON_CONTORNO}>
            Compartir reporte
          </button>
          {reporte.estado_caso !== 'atendido' && (
            <button type="button" onClick={() => onAviso('atendido')} className={BOTON_CONTORNO}>
              Informar que ya fue atendido
            </button>
          )}
        </div>
        <p role="status" className="m-0 min-h-5 text-sm font-semibold text-atendido-texto">
          {aviso}
        </p>
      </div>
    </article>
  );
}

function Mensaje({ titulo, texto, accion }: { titulo: string; texto: string; accion: ReactNode }) {
  return (
    <div role="alert" className="flex flex-col items-start gap-3 rounded-tarjeta border border-kraft bg-white p-8">
      <h1 className="m-0 font-titulo text-3xl font-normal text-tinta">{titulo}</h1>
      <p className="m-0 text-gris-2">{texto}</p>
      {accion}
    </div>
  );
}

function Esqueleto() {
  return (
    <div
      aria-busy="true"
      aria-label="Cargando la ficha"
      className="flex flex-wrap gap-8 rounded-[10px] border border-kraft bg-cartel p-6 motion-safe:animate-pulse"
    >
      <div className="h-[360px] min-w-0 flex-[1_1_320px] rounded-[6px] bg-kraft-suave" />
      <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-4">
        <div className="h-8 w-48 rounded-boton bg-kraft-suave" />
        <div className="h-12 w-3/4 rounded-boton bg-kraft-suave" />
        <div className="h-14 rounded-boton bg-kraft-suave" />
        <div className="h-32 rounded-boton bg-kraft-suave" />
      </div>
    </div>
  );
}
