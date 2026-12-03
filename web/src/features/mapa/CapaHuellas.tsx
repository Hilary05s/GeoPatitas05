import { MarcadorHuella } from '@/components/mapa/MarcadorHuella';
import { ESTILO_ESTADO } from '@/lib/estados';
import { tituloReporte } from '@/lib/etiquetas';
import type { Id, ReportePublico } from '@/types';

import { TAMANO_HUELLA } from './constantes';

interface CapaHuellasProps {
  reportes: ReportePublico[];
  /** Corrimiento visual de cada huella (ver posiciones.ts). */
  desplazamientos: Map<Id, readonly [number, number]>;
  onSeleccionar: (id: Id) => void;
}

const SIN_DESPLAZAMIENTO = [0, 0] as const;

/**
 * Una huella por reporte, de color según su estado. Se activa con clic,
 * toque, o Tab + Enter/Espacio.
 * 🔒 Todas se colocan en el CENTRO de su zona (lat_centro/lng_centro);
 * solo el dibujo se corre unos píxeles para que no se encimen.
 */
export function CapaHuellas({ reportes, desplazamientos, onSeleccionar }: CapaHuellasProps) {
  return (
    <>
      {reportes.map((reporte) => {
        const estilo = ESTILO_ESTADO[reporte.estado_caso];
        return (
          <MarcadorHuella
            key={reporte.id}
            posicion={[reporte.lat_centro, reporte.lng_centro]}
            color={estilo.colorHuella}
            tamano={TAMANO_HUELLA}
            desplazamiento={desplazamientos.get(reporte.id) ?? SIN_DESPLAZAMIENTO}
            etiqueta={`${tituloReporte(reporte)}, ${estilo.etiqueta}, ${reporte.zona} (aproximada). Ver posibles avistamientos`}
            onActivar={() => onSeleccionar(reporte.id)}
          />
        );
      })}
    </>
  );
}
