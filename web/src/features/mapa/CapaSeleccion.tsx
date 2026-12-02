import { useMemo } from 'react';
import { Circle, Marker } from 'react-leaflet';

import { RADIO_ZONA_M } from '@/components/mapa/constantes-mapa';
import { crearIconoHuella } from '@/components/mapa/iconoHuella';
import type { Id, NivelSimilitud, ReportePublico, ReporteSimilar } from '@/types';

import { COLOR_SIMILITUD, ESTILO_ESTADO, ETIQUETA_NIVEL, NIVELES, SEPARACION_SELECCION, TAMANO_HUELLA } from './constantes';
import { tituloReporte } from './etiquetas';
import { desplazamientosPorZona } from './posiciones';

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
        <Marker
          key={similar.id}
          position={[similar.zona.lat_centro, similar.zona.lng_centro]}
          icon={crearIconoHuella({
            color: COLOR_SIMILITUD[similar.nivel],
            tamano: TAMANO_HUELLA,
            desplazamiento: desplazamientos.get(similar.id) ?? [0, 0],
          })}
          title={`Posible avistamiento · ${ETIQUETA_NIVEL[similar.nivel]} · ${similar.zona.nombre} (aproximada)`}
          eventHandlers={{ click: () => onSeleccionar(similar.id) }}
        />
      ))}

      <Marker
        position={[reporte.lat_centro, reporte.lng_centro]}
        icon={crearIconoHuella({
          color: colorSeleccion,
          tamano: TAMANO_HUELLA,
          seleccionada: true,
          desplazamiento: desplazamientos.get(reporte.id) ?? [0, 0],
        })}
        zIndexOffset={1000}
        title={`Seleccionado: ${tituloReporte(reporte)} · ${reporte.zona} (aproximada)`}
      />
    </>
  );
}
