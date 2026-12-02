import type { Map as MapaLeaflet } from 'leaflet';
import { useEffect } from 'react';
import { useMap, useMapEvents } from 'react-leaflet';

interface ControlMapaProps {
  /** Entrega la instancia de Leaflet para encuadrar o centrar desde fuera del mapa. */
  onMapa: (mapa: MapaLeaflet) => void;
  /** Clic en el mapa vacío (no en una huella). */
  onClicVacio: () => void;
}

/** Componente invisible dentro de <MapaBase>: conecta el mapa con la página. */
export function ControlMapa({ onMapa, onClicVacio }: ControlMapaProps) {
  const mapa = useMap();

  useEffect(() => {
    onMapa(mapa);
  }, [mapa, onMapa]);

  // Las huellas no propagan su clic al mapa: esto solo llega si se tocó un espacio vacío
  useMapEvents({ click: onClicVacio });

  return null;
}
