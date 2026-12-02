import { Marker } from 'react-leaflet';

import { crearIconoHuella } from '@/components/mapa/iconoHuella';
import type { Id, ReportePublico } from '@/types';

import { ESTILO_ESTADO, TAMANO_HUELLA } from './constantes';
import { tituloReporte } from './etiquetas';

interface CapaHuellasProps {
  reportes: ReportePublico[];
  /** Corrimiento visual de cada huella (ver posiciones.ts). */
  desplazamientos: Map<Id, readonly [number, number]>;
  onSeleccionar: (id: Id) => void;
}

/**
 * Una huella por reporte, de color según su estado.
 * 🔒 Todas se colocan en el CENTRO de su zona (lat_centro/lng_centro);
 * solo el dibujo se corre unos píxeles para que no se encimen.
 */
export function CapaHuellas({ reportes, desplazamientos, onSeleccionar }: CapaHuellasProps) {
  return (
    <>
      {reportes.map((reporte) => {
        const estilo = ESTILO_ESTADO[reporte.estado_caso];
        return (
          <Marker
            key={reporte.id}
            position={[reporte.lat_centro, reporte.lng_centro]}
            icon={crearIconoHuella({
              color: estilo.colorHuella,
              tamano: TAMANO_HUELLA,
              desplazamiento: desplazamientos.get(reporte.id) ?? [0, 0],
            })}
            title={`${tituloReporte(reporte)} · ${estilo.etiqueta} · ${reporte.zona} (aproximada)`}
            eventHandlers={{ click: () => onSeleccionar(reporte.id) }}
          />
        );
      })}
    </>
  );
}
