import { useEffect } from 'react';

import type { AdopcionPublica } from '@/types';

import { ETIQUETA_EDAD, ETIQUETA_ESTADO_ADOPCION, ETIQUETA_SEXO, ETIQUETA_TAMANO } from './etiquetas';

interface ModalAdopcionProps {
  adopcion: AdopcionPublica;
  onCerrar: () => void;
}

/**
 * Vista de detalle para "Conocer más".
 * Cuando exista GET /api/adopciones/:id en la API, aquí se cargará el contacto del responsable.
 */
export function ModalAdopcion({ adopcion, onCerrar }: ModalAdopcionProps) {
  useEffect(() => {
    function manejarTecla(evento: KeyboardEvent) {
      if (evento.key === 'Escape') onCerrar();
    }
    window.addEventListener('keydown', manejarTecla);
    return () => window.removeEventListener('keydown', manejarTecla);
  }, [onCerrar]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-adopcion-titulo"
      onClick={onCerrar}
      className="fixed inset-0 z-[1200] flex items-center justify-center bg-tinta-oscura/60 p-4"
    >
      <div
        onClick={(evento) => evento.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-lg flex-col gap-4 overflow-y-auto rounded-tarjeta border border-kraft bg-cartel p-6 text-texto shadow-xl max-sm:p-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="m-0 font-cartel text-lg tracking-[1.2px] text-sepia">SE BUSCA HOGAR</p>
            <h2
              id="modal-adopcion-titulo"
              className="m-0 font-titulo text-3xl leading-tight font-normal text-tinta"
            >
              {adopcion.nombre}
            </h2>
          </div>

          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar detalle"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-boton border border-linea bg-white text-lg font-bold text-tinta transition hover:bg-kraft-suave"
          >
            ✕
          </button>
        </div>

        <div className="flex h-56 w-full items-center justify-center overflow-hidden rounded-[8px] border border-tinta bg-kraft-suave text-sm font-semibold text-sepia-texto">
          {adopcion.foto_url ? (
            <img
              src={adopcion.foto_url}
              alt={`Foto de ${adopcion.nombre}`}
              className="size-full object-cover"
            />
          ) : (
            <span>[Foto]</span>
          )}
        </div>

        <dl className="m-0 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-boton bg-white px-3 py-2">
            <dt className="text-xs text-gris">Edad</dt>
            <dd className="m-0 text-sm font-bold text-tinta">{ETIQUETA_EDAD[adopcion.edad]}</dd>
          </div>
          <div className="rounded-boton bg-white px-3 py-2">
            <dt className="text-xs text-gris">Tamaño</dt>
            <dd className="m-0 text-sm font-bold text-tinta">{ETIQUETA_TAMANO[adopcion.tamano]}</dd>
          </div>
          <div className="rounded-boton bg-white px-3 py-2">
            <dt className="text-xs text-gris">Sexo</dt>
            <dd className="m-0 text-sm font-bold text-tinta">{ETIQUETA_SEXO[adopcion.sexo]}</dd>
          </div>
          <div className="rounded-boton bg-white px-3 py-2">
            <dt className="text-xs text-gris">Estado</dt>
            <dd className="m-0 text-sm font-bold text-tinta">
              {ETIQUETA_ESTADO_ADOPCION[adopcion.estado]}
            </dd>
          </div>
        </dl>

        <p className="m-0 text-[15px] leading-relaxed text-texto">
          {adopcion.descripcion?.trim() || 'Sin descripción adicional por el momento.'}
        </p>

        <div className="rounded-boton border border-kraft-interior bg-kraft-suave px-4 py-3 text-sm text-sepia-texto">
          Próximamente podrás ver aquí los datos de contacto de la persona u organización responsable
          para iniciar la adopción.
        </div>

        <button
          type="button"
          onClick={onCerrar}
          className="inline-flex min-h-11 w-full items-center justify-center rounded-boton bg-tinta px-5 py-2.5 text-[15px] font-bold text-white transition hover:bg-tinta-oscura"
        >
          Cerrar
        </button>
      </div>
    </div>
  );
}
