import { useEffect, useRef } from 'react';
import { Link } from 'react-router';

import { IconoHuella } from '@/layout/IconoHuella';
import { ESTILO_ESTADO } from '@/lib/estados';
import { ETIQUETA_COLOR_PELO, ETIQUETA_SENA, ETIQUETA_SEXO, ETIQUETA_TAMANO, haceCuanto, tituloReporte } from '@/lib/etiquetas';
import type { ReportePublico, ReporteSimilar } from '@/types';

import { COLOR_SIMILITUD, ETIQUETA_NIVEL, NIVELES } from './constantes';
import { textoCoincidencia } from './etiquetas';

interface TarjetaReporteProps {
  /** "flotante": arriba a la derecha del mapa (escritorio). "hoja": dentro de la hoja inferior (celular). */
  variante: 'flotante' | 'hoja';
  /** null mientras carga (si no estaba en la lista). */
  reporte: ReportePublico | null;
  errorReporte: string | null;
  similares: ReporteSimilar[] | null;
  errorSimilares: string | null;
  onCerrar: () => void;
  onReintentar: () => void;
  /** Centra el mapa en un posible avistamiento. */
  onEnfocarSimilar: (similar: ReporteSimilar) => void;
}

/**
 * Tarjeta del perrito seleccionado (arriba a la derecha del mapa).
 * z-[1000] dentro del contenedor del mapa: queda por debajo del encabezado (z-1100)
 * y del modal de adopciones (z-1200).
 */
export function TarjetaReporte({
  variante,
  reporte,
  errorReporte,
  similares,
  errorSimilares,
  onCerrar,
  onReintentar,
  onEnfocarSimilar,
}: TarjetaReporteProps) {
  const tarjetaRef = useRef<HTMLElement>(null);

  // Al abrir (o cambiar de perrito), el foco pasa a la tarjeta para leerla con teclado/lector
  const idActual = reporte?.id;
  useEffect(() => {
    tarjetaRef.current?.focus({ preventScroll: true });
  }, [idActual]);

  const titulo = reporte ? tituloReporte(reporte) : 'Cargando…';

  return (
    <section
      ref={tarjetaRef}
      tabIndex={-1}
      aria-label={`Detalle: ${titulo}`}
      className={
        variante === 'flotante'
          ? 'absolute top-4 right-4 z-[1000] flex max-h-[calc(100%-3rem)] w-[320px] flex-col overflow-hidden rounded-[18px] bg-white shadow-[0_8px_24px_rgba(0,0,0,0.16)] outline-none'
          : 'relative flex flex-col overflow-hidden rounded-[18px] bg-white outline-none'
      }
    >
      <button
        type="button"
        onClick={onCerrar}
        aria-label="Cerrar detalle"
        className="absolute top-2 right-2 z-10 flex size-9 items-center justify-center rounded-full bg-white text-lg text-texto shadow-[0_1px_4px_rgba(0,0,0,0.15)] transition hover:bg-crema"
      >
        <span aria-hidden="true">×</span>
      </button>

      <div className={variante === 'flotante' ? 'overflow-y-auto' : ''}>
        <div
          className={`flex items-center justify-center bg-menta text-marca ${variante === 'flotante' ? 'h-[130px]' : 'h-[110px]'}`}
        >
          {reporte?.foto_url ? (
            <img src={reporte.foto_url} alt={`Foto de ${titulo}`} className="size-full object-cover" />
          ) : (
            <span className="flex flex-col items-center gap-1 text-[13px] font-semibold">
              <IconoHuella size={30} />
              Sin foto
            </span>
          )}
        </div>

        <div className="flex flex-col gap-3 p-4">
          {errorReporte ? (
            <p role="alert" className="m-0 text-sm font-semibold text-peligro">
              {errorReporte}
            </p>
          ) : !reporte ? (
            <p className="m-0 text-sm text-gris">Cargando…</p>
          ) : (
            <DatosReporte reporte={reporte} />
          )}

          {reporte && (
            <PosiblesAvistamientos
              similares={similares}
              error={errorSimilares}
              onReintentar={onReintentar}
              onEnfocar={onEnfocarSimilar}
            />
          )}
        </div>
      </div>
    </section>
  );
}

function DatosReporte({ reporte }: { reporte: ReportePublico }) {
  const estilo = ESTILO_ESTADO[reporte.estado_caso];
  const colorPelo = reporte.color_pelo ? ETIQUETA_COLOR_PELO[reporte.color_pelo] : null;
  // El detalle libre del color solo si dice algo más que el color de pelo ("Negro" = "negro")
  const detalleColor =
    reporte.color && reporte.color.trim().toLowerCase() !== colorPelo?.toLowerCase() ? reporte.color : null;
  const caracteristicas = [
    colorPelo ? `Pelo ${colorPelo}` : null,
    detalleColor,
    `Tamaño ${ETIQUETA_TAMANO[reporte.tamano]}`,
    ETIQUETA_SEXO[reporte.sexo],
    ...reporte.senas.map((sena) => ETIQUETA_SENA[sena]),
  ].filter((texto): texto is string => Boolean(texto));

  return (
    <>
      <div className="flex items-center justify-between gap-2 pr-1 text-xs text-gris">
        <span className={`rounded-full px-2.5 py-1 font-bold whitespace-nowrap ${estilo.claseInsignia}`}>
          {estilo.etiqueta}
        </span>
        <span>{haceCuanto(reporte.fecha_avistamiento)}</span>
      </div>

      <h2 className="m-0 text-[17px] leading-snug font-bold text-texto">{tituloReporte(reporte)}</h2>

      {reporte.descripcion && <p className="m-0 line-clamp-3 text-sm text-gris-2">{reporte.descripcion}</p>}

      <ul aria-label="Características" className="m-0 flex list-none flex-wrap gap-1.5 p-0">
        {caracteristicas.map((texto) => (
          <li key={texto} className="rounded-full bg-crema px-2.5 py-1 text-xs font-semibold text-sepia-texto">
            {texto}
          </li>
        ))}
      </ul>

      <p className="m-0 text-sm text-gris">{reporte.zona} (zona aproximada)</p>

      <Link
        to={`/reporte/${reporte.id}`}
        className="inline-flex min-h-11 items-center justify-center rounded-boton bg-tinta px-4 py-2.5 text-[15px] font-bold text-white no-underline transition hover:bg-tinta-oscura"
      >
        Ver ficha
      </Link>
    </>
  );
}

interface PosiblesAvistamientosProps {
  similares: ReporteSimilar[] | null;
  error: string | null;
  onReintentar: () => void;
  onEnfocar: (similar: ReporteSimilar) => void;
}

function PosiblesAvistamientos({ similares, error, onReintentar, onEnfocar }: PosiblesAvistamientosProps) {
  return (
    <div className="mt-1 flex flex-col gap-2.5 border-t border-borde-suave pt-3">
      <h3 className="m-0 text-[15px] font-bold text-texto">Posibles avistamientos</h3>

      <div className="flex items-start gap-2">
        <span aria-hidden="true" className="mt-1 flex flex-none gap-1">
          {NIVELES.map((nivel) => (
            <i key={nivel} className="inline-block size-3 rounded-full" style={{ background: COLOR_SIMILITUD[nivel] }} />
          ))}
        </span>
        <p className="m-0 text-xs text-gris-2">
          Huellas moradas: reportes de perritos con características similares. Más oscuro = más parecido.
        </p>
      </div>

      {error ? (
        <div role="alert" className="flex flex-col items-start gap-2">
          <p className="m-0 text-sm font-semibold text-peligro">{error}</p>
          <button
            type="button"
            onClick={onReintentar}
            className="inline-flex min-h-11 items-center rounded-boton bg-accion px-4 py-2 text-sm font-bold text-accion-texto transition hover:bg-accion-hover"
          >
            Reintentar
          </button>
        </div>
      ) : similares === null ? (
        <p aria-live="polite" className="m-0 text-sm text-gris">
          Buscando avistamientos parecidos…
        </p>
      ) : similares.length === 0 ? (
        <p aria-live="polite" className="m-0 text-sm text-gris">
          No hay otros avistamientos parecidos por ahora.
        </p>
      ) : (
        <ul aria-label="Avistamientos parecidos" className="m-0 flex list-none flex-col gap-1.5 p-0">
          {similares.map((similar) => (
            <li key={similar.id}>
              <button
                type="button"
                onClick={() => onEnfocar(similar)}
                aria-label={`Ver en el mapa: ${similar.zona.nombre}, ${ETIQUETA_NIVEL[similar.nivel]}`}
                className="flex w-full items-start gap-2.5 rounded-xl border border-borde-suave bg-white p-2.5 text-left transition hover:bg-crema"
              >
                <i
                  aria-hidden="true"
                  className="mt-1 inline-block size-3.5 flex-none rounded-full"
                  style={{ background: COLOR_SIMILITUD[similar.nivel] }}
                />
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-sm font-bold text-texto">
                    {similar.zona.nombre} · {ETIQUETA_NIVEL[similar.nivel].toLowerCase()}
                  </span>
                  <span className="text-xs text-gris">{haceCuanto(similar.fecha_avistamiento)}</span>
                  <span className="text-xs text-gris-2">
                    Coincide: {similar.coincidencias.map(textoCoincidencia).join(', ')}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
