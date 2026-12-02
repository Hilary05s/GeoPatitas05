import L from 'leaflet';
import type { Map as MapaLeaflet } from 'leaflet';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { AttributionControl, ZoomControl } from 'react-leaflet';

import { RADIO_ZONA_M } from '@/components/mapa/constantes-mapa';
import { MapaBase } from '@/components/mapa/MapaBase';
import type { EstadoCaso, Id, ReporteSimilar } from '@/types';

import { CapaHuellas } from './CapaHuellas';
import { CapaSeleccion } from './CapaSeleccion';
import { SEPARACION_HUELLAS, ZOOM_ENFOQUE, ZOOM_VISTA_GENERAL } from './constantes';
import { ControlMapa } from './ControlMapa';
import { alturaDeNivel, HojaInferior } from './HojaInferior';
import type { NivelHoja } from './HojaInferior';
import { LeyendaMapa } from './LeyendaMapa';
import { PanelReportes } from './PanelReportes';
import { desplazamientosPorZona } from './posiciones';
import { TarjetaReporte } from './TarjetaReporte';
import { useDetalleReporte } from './useDetalleReporte';
import { useAltoEncabezado, useEsMovil } from './usePantalla';
import { useReportesMapa } from './useReportesMapa';

/** En el celular el mapa nunca mide menos que esto, aunque el encabezado sea alto. */
const ALTO_MINIMO_MAPA_MOVIL = 420;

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
 * Al seleccionar un perrito (huella, lista o teclado): solo se ven él y sus
 * posibles avistamientos (GET /api/reportes/:id/similares), con círculos de
 * zona, y se abre la tarjeta. Se cierra con X, Esc o tocando el mapa vacío.
 *
 * Escritorio: lista a la izquierda y tarjeta flotante sobre el mapa.
 * Celular: el mapa ocupa la pantalla; lista y tarjeta van en una hoja inferior deslizable.
 */
export function MapaPage() {
  const [estado, setEstado] = useState<EstadoCaso | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const [seleccionadoId, setSeleccionadoId] = useState<Id | null>(null);
  const [mapa, setMapa] = useState<MapaLeaflet | null>(null);
  const [nivelHoja, setNivelHoja] = useState<NivelHoja>('minima');

  const esMovil = useEsMovil();
  const altoEncabezado = useAltoEncabezado();
  const contenedorRef = useRef<HTMLDivElement>(null);
  // El contenedor cambia al pasar de escritorio a celular: volver a observarlo
  const altoContenedor = useAltoElemento(contenedorRef, esMovil);

  const { reportes, cargando, error, reintentar } = useReportesMapa(estado);
  const detalle = useDetalleReporte(seleccionadoId, reportes);
  const { reporte, similares } = detalle;

  const visibles = useMemo(() => {
    const texto = normalizar(busqueda.trim());
    if (!texto) return reportes;
    return reportes.filter((r) => normalizar(r.zona).includes(texto));
  }, [reportes, busqueda]);

  const desplazamientos = useMemo(() => desplazamientosPorZona(visibles, SEPARACION_HUELLAS), [visibles]);

  // ---------- Seleccionar y cerrar ----------

  const seleccionar = useCallback((id: Id) => {
    setSeleccionadoId(id);
    setNivelHoja('media');
  }, []);

  /** Al cerrar con X o Esc, el foco vuelve al reporte en la lista (o al mapa). */
  const devolverFocoA = useRef<Id | null>(null);
  const cerrar = useCallback((devolverFoco: boolean) => {
    setSeleccionadoId((actual) => {
      devolverFocoA.current = devolverFoco ? actual : null;
      return null;
    });
    setNivelHoja('minima');
  }, []);
  const cerrarConFoco = useCallback(() => cerrar(true), [cerrar]);
  const cerrarSinFoco = useCallback(() => cerrar(false), [cerrar]);

  useEffect(() => {
    if (seleccionadoId !== null || devolverFocoA.current === null) return;
    const id = devolverFocoA.current;
    devolverFocoA.current = null;
    const destino =
      document.querySelector<HTMLElement>(`[data-reporte-id="${id}"]`) ??
      contenedorRef.current?.querySelector<HTMLElement>('.leaflet-container');
    destino?.focus({ preventScroll: true });
  }, [seleccionadoId]);

  // Esc cierra la tarjeta
  useEffect(() => {
    if (seleccionadoId === null) return;
    const alPresionar = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') cerrarConFoco();
    };
    document.addEventListener('keydown', alPresionar);
    return () => document.removeEventListener('keydown', alPresionar);
  }, [seleccionadoId, cerrarConFoco]);

  // ---------- Mover el mapa ----------

  // Leaflet no detecta solo que cambió el tamaño de su contenedor
  useEffect(() => {
    mapa?.invalidateSize();
  }, [mapa, altoContenedor, esMovil]);

  // Encuadrar al seleccionado y sus similares (cuando ya llegaron)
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
    const margenes = esMovil
      ? // La hoja inferior abre a media altura al seleccionar
        { paddingTopLeft: L.point(24, 24), paddingBottomRight: L.point(24, alturaDeNivel('media', altoContenedor) + 16) }
      : { paddingTopLeft: L.point(64, 32), paddingBottomRight: L.point(360, 32) };
    mapa.fitBounds(limites, { ...margenes, maxZoom: ZOOM_ENFOQUE });
    // A propósito solo depende del perrito y sus similares: no re-encuadrar al arrastrar la hoja
  }, [mapa, reporte, similares]);

  const enfocarSimilar = useCallback(
    (similar: ReporteSimilar) => {
      if (!mapa) return;
      const zoom = Math.max(mapa.getZoom(), ZOOM_ENFOQUE - 1);
      const centro = L.latLng(similar.zona.lat_centro, similar.zona.lng_centro);
      if (esMovil) {
        // Que quede en la parte del mapa que no tapa la hoja
        const tapado = alturaDeNivel(nivelHoja, altoContenedor);
        const punto = mapa.project(centro, zoom).add([0, tapado / 2]);
        mapa.setView(mapa.unproject(punto, zoom), zoom);
      } else {
        mapa.setView(centro, zoom);
      }
    },
    [mapa, esMovil, nivelHoja, altoContenedor],
  );

  const limpiarFiltros = useCallback(() => {
    setBusqueda('');
    setEstado(null);
  }, []);

  // ---------- Vista ----------

  const panel = (
    <PanelReportes
      variante={esMovil ? 'hoja' : 'lateral'}
      busqueda={busqueda}
      onBusqueda={setBusqueda}
      estado={estado}
      onEstado={setEstado}
      onLimpiarFiltros={limpiarFiltros}
      reportes={visibles}
      cargando={cargando}
      error={error}
      onReintentar={reintentar}
      seleccionadoId={seleccionadoId}
      onSeleccionar={seleccionar}
    />
  );

  const tarjeta =
    seleccionadoId === null ? null : (
      <TarjetaReporte
        variante={esMovil ? 'hoja' : 'flotante'}
        reporte={reporte}
        errorReporte={detalle.errorReporte}
        similares={similares}
        errorSimilares={detalle.errorSimilares}
        onCerrar={cerrarConFoco}
        onReintentar={detalle.reintentar}
        onEnfocarSimilar={enfocarSimilar}
      />
    );

  const mapaConCapas = (
    // En el celular la hoja inferior taparía la atribución de OpenStreetMap (obligatoria): va arriba
    <MapaBase className="size-full" zoom={ZOOM_VISTA_GENERAL} zoomControl={false} attributionControl={!esMovil}>
      {esMovil && <AttributionControl position="topright" />}
      <ZoomControl position="topleft" zoomInTitle="Acercar" zoomOutTitle="Alejar" />
      <ControlMapa onMapa={setMapa} onClicVacio={cerrarSinFoco} />
      {seleccionadoId === null ? (
        <CapaHuellas reportes={visibles} desplazamientos={desplazamientos} onSeleccionar={seleccionar} />
      ) : reporte ? (
        <CapaSeleccion reporte={reporte} similares={similares} onSeleccionar={seleccionar} />
      ) : null}
    </MapaBase>
  );

  const avisoCarga = cargando && (
    <p
      role="status"
      className="absolute top-4 left-1/2 z-[1000] m-0 -translate-x-1/2 rounded-full whitespace-nowrap max-sm:top-9 bg-white px-4 py-2 text-sm font-semibold text-tinta shadow-[0_2px_8px_rgba(0,0,0,0.15)]"
    >
      Cargando reportes…
    </p>
  );

  if (esMovil) {
    return (
      <section aria-label="Explorar mapa">
        <h1 className="sr-only">Explorar mapa</h1>
        {/* z-0: contexto propio, todo lo de adentro queda bajo el encabezado (z-1100) */}
        <div
          ref={contenedorRef}
          className="relative z-0 w-full overflow-hidden bg-[#f1ebdd]"
          style={{ height: `max(${ALTO_MINIMO_MAPA_MOVIL}px, calc(100dvh - ${altoEncabezado}px))` }}
        >
          {mapaConCapas}
          {avisoCarga}
          {altoContenedor > 0 && (
            <HojaInferior
              altoContenedor={altoContenedor}
              nivel={nivelHoja}
              onNivel={setNivelHoja}
              etiqueta={seleccionadoId === null ? 'Lista de reportes' : 'Detalle del perrito'}
            >
              {tarjeta ?? panel}
            </HojaInferior>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto w-full max-w-sitio-ancho px-6 py-8">
      <h1 className="sr-only">Explorar mapa</h1>
      <div className="flex flex-wrap items-start gap-6">
        {panel}
        {/* z-0: contexto propio, controles de Leaflet (z 1000) y tarjeta quedan bajo el encabezado (z 1100) */}
        <div
          ref={contenedorRef}
          className="relative z-0 h-[680px] min-w-0 flex-[999_1_560px] overflow-hidden rounded-3xl border border-[#e4dac6] bg-[#f1ebdd]"
        >
          {mapaConCapas}
          {avisoCarga}
          {tarjeta ?? <LeyendaMapa />}
        </div>
      </div>
    </section>
  );
}

/** Alto en px de un elemento, actualizado con ResizeObserver. */
function useAltoElemento(ref: RefObject<HTMLElement | null>, clave: unknown) {
  const [alto, setAlto] = useState(0);
  useEffect(() => {
    const elemento = ref.current;
    if (!elemento) return;
    const medir = () => setAlto(elemento.getBoundingClientRect().height);
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(elemento);
    return () => observador.disconnect();
  }, [ref, clave]);
  return alto;
}

/** Minúsculas y sin acentos: "Zona Poniente" ≈ "zona poniente". */
function normalizar(texto: string) {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}
