import { Circle, MapContainer, TileLayer, Tooltip } from 'react-leaflet';

import type { Id, Zona } from '@/types';

const CENTRO_SANTIAGO: [number, number] = [21.811, -105.209];
const LIMITES_CIUDAD: [[number, number], [number, number]] = [
  [21.74, -105.29],
  [21.88, -105.13],
];
const RADIO_ZONA_METROS = 320;

interface MapaSelectorZonaProps {
  zonas: Zona[];
  zonaId: Id | null;
  cargando: boolean;
  errorZonas: string | null;
  errorCampo?: string;
  onSeleccionar: (zonaId: Id) => void;
  onReintentar: () => void;
}

/**
 * Mini mapa de selección de zona aproximada (Leaflet + OpenStreetMap).
 * Solo guarda `zona_id` (nunca coordenadas exactas ni domicilios). Ver docs/MAPA.md.
 */
export function MapaSelectorZona({
  zonas,
  zonaId,
  cargando,
  errorZonas,
  errorCampo,
  onSeleccionar,
  onReintentar,
}: MapaSelectorZonaProps) {
  const zonaSeleccionada = zonas.find((z) => z.id === zonaId) ?? null;

  return (
    <aside className="flex min-w-0 flex-[1_1_360px] flex-col gap-3.5 rounded-tarjeta bg-white p-6 shadow-xs max-sm:p-5">
      <div className="flex flex-col gap-1">
        <h2 className="m-0 font-titulo text-2xl leading-tight font-normal text-tinta">
          Ubicación aproximada
        </h2>
        <p className="m-0 text-sm text-gris-2">
          Toca el mapa para marcar una zona. Nunca pidas ni compartas domicilios exactos.
        </p>
      </div>

      {errorZonas ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-3 rounded-boton border border-linea bg-crema px-4 py-8 text-center"
        >
          <p className="m-0 text-sm font-semibold text-peligro">{errorZonas}</p>
          <button
            type="button"
            onClick={onReintentar}
            className="inline-flex min-h-11 items-center justify-center rounded-boton bg-accion px-4 py-2 text-sm font-bold text-accion-texto transition hover:bg-accion-hover"
          >
            Reintentar
          </button>
        </div>
      ) : (
        <div className="relative z-0 h-[440px] w-full overflow-hidden rounded-[16px] border border-linea bg-crema max-sm:h-[320px]">
          <MapContainer
            center={CENTRO_SANTIAGO}
            zoom={14}
            minZoom={13}
            maxZoom={16}
            maxBounds={LIMITES_CIUDAD}
            className="size-full"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {zonas.map((zona) => {
              const activa = zona.id === zonaId;
              return (
                <Circle
                  key={zona.id}
                  center={[zona.lat_centro, zona.lng_centro]}
                  radius={RADIO_ZONA_METROS}
                  pathOptions={{
                    color: 'var(--color-marca)',
                    weight: activa ? 3 : 2,
                    dashArray: activa ? undefined : '6 6',
                    fillColor: 'var(--color-marca)',
                    fillOpacity: activa ? 0.24 : 0.1,
                  }}
                  eventHandlers={{
                    click: () => onSeleccionar(zona.id),
                  }}
                >
                  <Tooltip direction="center" permanent>
                    <span className="font-sans text-xs font-bold text-tinta">{zona.nombre}</span>
                  </Tooltip>
                </Circle>
              );
            })}
          </MapContainer>
        </div>
      )}

      {!cargando && zonas.length > 0 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Zonas disponibles">
          {zonas.map((zona) => {
            const activa = zona.id === zonaId;
            return (
              <button
                key={zona.id}
                type="button"
                aria-pressed={activa}
                onClick={() => onSeleccionar(zona.id)}
                className={
                  activa
                    ? 'inline-flex min-h-11 items-center rounded-full border-2 border-marca bg-marca px-3.5 py-2 text-xs font-bold text-white transition'
                    : 'inline-flex min-h-11 items-center rounded-full border-2 border-dashed border-marca bg-white px-3.5 py-2 text-xs font-bold text-tinta transition hover:bg-menta'
                }
              >
                {zona.nombre}
              </button>
            );
          })}
        </div>
      )}

      <p
        aria-live="polite"
        className={`m-0 text-sm font-bold ${errorCampo ? 'text-peligro' : 'text-tinta'}`}
      >
        {cargando
          ? 'Cargando zonas…'
          : errorCampo
            ? errorCampo
            : zonaSeleccionada
              ? `Zona seleccionada: ${zonaSeleccionada.nombre}`
              : 'Aún no eliges una zona'}
      </p>
    </aside>
  );
}
