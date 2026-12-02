import type { ReactNode } from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import type { MapContainerProps } from 'react-leaflet';

import { ATRIBUCION_OSM, CIUDAD_ACTUAL, URL_MOSAICOS } from './constantes-mapa';
import type { Ciudad } from './constantes-mapa';

type MapaBaseProps = Omit<MapContainerProps, 'center' | 'maxBounds' | 'minZoom' | 'maxZoom' | 'children'> & {
  /** Ciudad a mostrar (centro, límites y zoom). Por defecto, CIUDAD_ACTUAL. */
  ciudad?: Ciudad;
  /** Capas encima de los mosaicos: huellas, círculos de zona, etc. */
  children?: ReactNode;
};

/**
 * Mapa base compartido: MapContainer de react-leaflet con los mosaicos de
 * OpenStreetMap, su atribución y los límites de la ciudad.
 *
 * El contenedor necesita una altura (p. ej. className="size-full" dentro de
 * un div con altura). El CSS de Leaflet ya se importa en src/main.tsx.
 *
 *   <MapaBase className="size-full">
 *     <Circle center={...} radius={RADIO_ZONA_M} />
 *   </MapaBase>
 */
export function MapaBase({ ciudad = CIUDAD_ACTUAL, zoom, children, ...props }: MapaBaseProps) {
  return (
    <MapContainer
      center={ciudad.centro}
      zoom={zoom ?? ciudad.zoomInicial}
      minZoom={ciudad.zoomMin}
      maxZoom={ciudad.zoomMax}
      maxBounds={ciudad.limites}
      {...props}
    >
      <TileLayer attribution={ATRIBUCION_OSM} url={URL_MOSAICOS} />
      {children}
    </MapContainer>
  );
}
