import { useMemo, useState } from 'react';
import { ZoomControl } from 'react-leaflet';

import { MapaBase } from '@/components/mapa/MapaBase';
import type { EstadoCaso } from '@/types';

import { CapaHuellas } from './CapaHuellas';
import { SEPARACION_HUELLAS, ZOOM_VISTA_GENERAL } from './constantes';
import { LeyendaMapa } from './LeyendaMapa';
import { PanelReportes } from './PanelReportes';
import { desplazamientosPorZona } from './posiciones';
import { useReportesMapa } from './useReportesMapa';

/**
 * Página: Explorar mapa (/mapa)
 *
 * Como una Pokédex: muestra en qué zona ("ruta") se ha visto cada perrito,
 * nunca el punto exacto. Un perro de la calle se mueve y no tiene GPS.
 *
 * - Chips de estado → filtran en la API (?estado=).
 * - Buscador por colonia → filtra en el navegador por el nombre de la zona.
 * - Vista inicial limpia: solo huellas, sin círculos de zona.
 */
export function MapaPage() {
  const [estado, setEstado] = useState<EstadoCaso | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const { reportes, cargando, error, reintentar } = useReportesMapa(estado);

  const visibles = useMemo(() => {
    const texto = normalizar(busqueda.trim());
    if (!texto) return reportes;
    return reportes.filter((reporte) => normalizar(reporte.zona).includes(texto));
  }, [reportes, busqueda]);

  const desplazamientos = useMemo(() => desplazamientosPorZona(visibles, SEPARACION_HUELLAS), [visibles]);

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
        />

        {/* z-0 crea un contexto propio: los controles de Leaflet (z 1000) quedan bajo el encabezado (z 1100) */}
        <div className="relative z-0 h-[680px] min-w-0 flex-[999_1_560px] overflow-hidden rounded-3xl border border-[#e4dac6] bg-[#f1ebdd] max-sm:h-[520px]">
          <MapaBase className="size-full" zoom={ZOOM_VISTA_GENERAL} zoomControl={false}>
            <ZoomControl position="topleft" zoomInTitle="Acercar" zoomOutTitle="Alejar" />
            <CapaHuellas reportes={visibles} desplazamientos={desplazamientos} />
          </MapaBase>
          <LeyendaMapa />
        </div>
      </div>
    </section>
  );
}

/** Minúsculas y sin acentos: "Zona Poniente" ≈ "zona poniente". */
function normalizar(texto: string) {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}
