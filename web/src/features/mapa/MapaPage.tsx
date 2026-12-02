import L from 'leaflet';
import type { Map as MapaLeaflet } from 'leaflet';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ZoomControl } from 'react-leaflet';

import { RADIO_ZONA_M } from '@/components/mapa/constantes-mapa';
import { MapaBase } from '@/components/mapa/MapaBase';
import type { EstadoCaso, Id, ReporteSimilar } from '@/types';

import { CapaHuellas } from './CapaHuellas';
import { CapaSeleccion } from './CapaSeleccion';
import { SEPARACION_HUELLAS, ZOOM_ENFOQUE, ZOOM_VISTA_GENERAL } from './constantes';
import { ControlMapa } from './ControlMapa';
import { LeyendaMapa } from './LeyendaMapa';
import { PanelReportes } from './PanelReportes';
import { desplazamientosPorZona } from './posiciones';
import { TarjetaReporte } from './TarjetaReporte';
import { useDetalleReporte } from './useDetalleReporte';
import { useReportesMapa } from './useReportesMapa';

/**
 * Página: Explorar mapa (/mapa)
 *
 * Como una Pokédex: muestra en qué zona ("ruta") se ha visto cada perrito,
 * nunca el punto exacto. Un perro de la calle se mueve y no tiene GPS.
 *
 * Vista general (limpia): una huella por reporte, sin círculos de zona.
 * - Chips de estado → filtran en la API (?estado=).
 * - Buscador por colonia → filtra en el navegador por el nombre de la zona.
 *
 * Al seleccionar un perrito (huella o lista): solo se ven él y sus posibles
 * avistamientos (GET /api/reportes/:id/similares), con círculos de zona,
 * y se abre la tarjeta. Se cierra con X, Esc o tocando el mapa vacío.
 */
export function MapaPage() {
  const [estado, setEstado] = useState<EstadoCaso | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const [seleccionadoId, setSeleccionadoId] = useState<Id | null>(null);
  const [mapa, setMapa] = useState<MapaLeaflet | null>(null);

  const { reportes, cargando, error, reintentar } = useReportesMapa(estado);
  const detalle = useDetalleReporte(seleccionadoId, reportes);

  const visibles = useMemo(() => {
    const texto = normalizar(busqueda.trim());
    if (!texto) return reportes;
    return reportes.filter((reporte) => normalizar(reporte.zona).includes(texto));
  }, [reportes, busqueda]);

  const desplazamientos = useMemo(() => desplazamientosPorZona(visibles, SEPARACION_HUELLAS), [visibles]);

  const cerrar = useCallback(() => setSeleccionadoId(null), []);

  // Esc cierra la tarjeta
  useEffect(() => {
    if (seleccionadoId === null) return;
    const alPresionar = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') cerrar();
    };
    document.addEventListener('keydown', alPresionar);
    return () => document.removeEventListener('keydown', alPresionar);
  }, [seleccionadoId, cerrar]);

  // Encuadrar al seleccionado y sus similares (cuando ya llegaron)
  const { reporte, similares } = detalle;
  useEffect(() => {
    if (!mapa || !reporte || similares === null) return;
    const centros = [
      L.latLng(reporte.lat_centro, reporte.lng_centro),
      ...similares.map((s) => L.latLng(s.zona.lat_centro, s.zona.lng_centro)),
    ];
    // Cada zona con su círculo completo
    const limites = centros.reduce(
      (acumulado, centro) => acumulado.extend(centro.toBounds(RADIO_ZONA_M * 2)),
      centros[0]!.toBounds(RADIO_ZONA_M * 2),
    );
    mapa.fitBounds(limites, { ...margenesEncuadre(mapa), maxZoom: ZOOM_ENFOQUE });
  }, [mapa, reporte, similares]);

  const enfocarSimilar = useCallback(
    (similar: ReporteSimilar) => {
      mapa?.setView([similar.zona.lat_centro, similar.zona.lng_centro], Math.max(mapa.getZoom(), ZOOM_ENFOQUE - 1));
    },
    [mapa],
  );

  return (
    <section className="mx-auto w-full max-w-sitio-ancho px-6 py-8 max-sm:px-4 max-sm:py-6">
      <h1 className="sr-only">Explorar mapa</h1>

      <div className="flex flex-wrap items-start gap-6">
        <PanelReportes
          busqueda={busqueda}
          onBusqueda={setBusqueda}
          estado={estado}
          onEstado={setEstado}
          reportes={visibles}
          cargando={cargando}
          error={error}
          onReintentar={reintentar}
          seleccionadoId={seleccionadoId}
          onSeleccionar={setSeleccionadoId}
        />

        {/* z-0 crea un contexto propio: los controles de Leaflet (z 1000) y la tarjeta quedan bajo el encabezado (z 1100) */}
        <div className="relative z-0 h-[680px] min-w-0 flex-[999_1_560px] overflow-hidden rounded-3xl border border-[#e4dac6] bg-[#f1ebdd] max-sm:h-[520px]">
          <MapaBase className="size-full" zoom={ZOOM_VISTA_GENERAL} zoomControl={false}>
            <ZoomControl position="topleft" zoomInTitle="Acercar" zoomOutTitle="Alejar" />
            <ControlMapa onMapa={setMapa} onClicVacio={cerrar} />
            {seleccionadoId !== null && reporte ? (
              <CapaSeleccion reporte={reporte} similares={similares} onSeleccionar={setSeleccionadoId} />
            ) : seleccionadoId === null ? (
              <CapaHuellas reportes={visibles} desplazamientos={desplazamientos} onSeleccionar={setSeleccionadoId} />
            ) : null}
          </MapaBase>

          {seleccionadoId === null ? (
            <LeyendaMapa />
          ) : (
            <TarjetaReporte
              reporte={reporte}
              errorReporte={detalle.errorReporte}
              similares={similares}
              errorSimilares={detalle.errorSimilares}
              onCerrar={cerrar}
              onReintentar={detalle.reintentar}
              onEnfocarSimilar={enfocarSimilar}
            />
          )}
        </div>
      </div>
    </section>
  );
}

/**
 * Márgenes para fitBounds según dónde está la tarjeta:
 * a la derecha en escritorio (320 px de ancho) o abajo en el celular.
 */
function margenesEncuadre(mapa: MapaLeaflet) {
  const { x: ancho, y: alto } = mapa.getSize();
  if (ancho < 640) {
    return { paddingTopLeft: L.point(24, 24), paddingBottomRight: L.point(24, Math.round(alto * 0.6)) };
  }
  return { paddingTopLeft: L.point(64, 32), paddingBottomRight: L.point(360, 32) };
}

/** Minúsculas y sin acentos: "Zona Poniente" ≈ "zona poniente". */
function normalizar(texto: string) {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}
