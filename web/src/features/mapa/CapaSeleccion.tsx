import { useMemo } from 'react';
import { Circle } from 'react-leaflet';

import { RADIO_ZONA_M } from '@/components/mapa/constantes-mapa';
import { MarcadorHuella } from '@/components/mapa/MarcadorHuella';
import { ESTILO_ESTADO } from '@/lib/estados';
import { tituloReporte } from '@/lib/etiquetas';
import type { Id, NivelSimilitud, ReportePublico, ReporteSimilar } from '@/types';

import { COLOR_SIMILITUD, ETIQUETA_NIVEL, NIVELES, SEPARACION_SELECCION, TAMANO_HUELLA } from './constantes';
import { desplazamientosPorZona } from './posiciones';

const SIN_DESPLAZAMIENTO = [0, 0] as const;

interface CapaSeleccionProps {
  reporte: ReportePublico;
  /** null mientras cargan: solo se ve la huella seleccionada. */
  similares: ReporteSimilar[] | null;
  onSeleccionar: (id: Id) => void;
}

/**
 * Vista al seleccionar un perrito:
 * - Su huella, más grande y con aro, y el círculo punteado de su zona.
 * - Solo los posibles avistamientos (las demás huellas se ocultan), en morado
 *   según su nivel, cada uno con el círculo de su zona en el mismo tono.
 * 🔒 Todo en el centro de las zonas; nunca ubicaciones exactas.
 */
export function CapaSeleccion({ reporte, similares, onSeleccionar }: CapaSeleccionProps) {
  const lista = useMemo(() => similares ?? [], [similares]);

  const desplazamientos = useMemo(
    () =>
      desplazamientosPorZona(
        [{ id: reporte.id, zona_id: reporte.zona_id }, ...lista.map((s) => ({ id: s.id, zona_id: s.zona.id }))],
        SEPARACION_SELECCION,
        reporte.id,
      ),
    [reporte.id, reporte.zona_id, lista],
  );

  // Un círculo por zona de los similares, con el tono del más parecido de esa zona
  const zonasSimilares = useMemo(() => {
    const porZona = new Map<Id, { centro: [number, number]; nivel: NivelSimilitud }>();
    for (const s of lista) {
      const actual = porZona.get(s.zona.id);
      if (!actual || NIVELES.indexOf(s.nivel) > NIVELES.indexOf(actual.nivel)) {
        porZona.set(s.zona.id, { centro: [s.zona.lat_centro, s.zona.lng_centro], nivel: s.nivel });
      }
    }
    return [...porZona.entries()];
  }, [lista]);

  const colorSeleccion = ESTILO_ESTADO[reporte.estado_caso].colorHuella;

  return (
    <>
      {zonasSimilares.map(([zonaId, { centro, nivel }]) => (
        <Circle
          key={`zona-${zonaId}`}
          center={centro}
          radius={RADIO_ZONA_M}
          interactive={false}
          pathOptions={{
            color: COLOR_SIMILITUD[nivel],
            weight: 2,
            dashArray: '6 6',
            fillColor: COLOR_SIMILITUD[nivel],
            fillOpacity: 0.08,
          }}
        />
      ))}

      <Circle
        center={[reporte.lat_centro, reporte.lng_centro]}
        radius={RADIO_ZONA_M}
        interactive={false}
        pathOptions={{
          color: colorSeleccion,
          weight: 3,
          dashArray: '6 6',
          fillColor: colorSeleccion,
          fillOpacity: 0.12,
        }}
      />

      {lista.map((similar) => (
        <MarcadorHuella
          key={similar.id}
          posicion={[similar.zona.lat_centro, similar.zona.lng_centro]}
          color={COLOR_SIMILITUD[similar.nivel]}
          tamano={TAMANO_HUELLA}
          desplazamiento={desplazamientos.get(similar.id) ?? SIN_DESPLAZAMIENTO}
          etiqueta={`Posible avistamiento, ${ETIQUETA_NIVEL[similar.nivel].toLowerCase()}, ${similar.zona.nombre} (aproximada). Ver sus avistamientos`}
          onActivar={() => onSeleccionar(similar.id)}
        />
      ))}

      <MarcadorHuella
        posicion={[reporte.lat_centro, reporte.lng_centro]}
        color={colorSeleccion}
        tamano={TAMANO_HUELLA}
        seleccionada
        presionado
        desplazamiento={desplazamientos.get(reporte.id) ?? SIN_DESPLAZAMIENTO}
        zIndexOffset={1000}
        etiqueta={`Seleccionado: ${tituloReporte(reporte)}, ${reporte.zona} (aproximada)`}
      />
    </>
  );
}
