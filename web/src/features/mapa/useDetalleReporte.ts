import { useEffect, useRef, useState } from 'react';

import { api, ApiError } from '@/lib/api';
import type { Id, ReportePublico, ReporteSimilar } from '@/types';

interface Detalle {
  /** El perrito seleccionado (null mientras carga, si no estaba en la lista). */
  reporte: ReportePublico | null;
  errorReporte: string | null;
  /** null mientras cargan. */
  similares: ReporteSimilar[] | null;
  errorSimilares: string | null;
}

const VACIO: Detalle = { reporte: null, errorReporte: null, similares: null, errorSimilares: null };

function mensajeDe(error: unknown, porDefecto: string) {
  return error instanceof ApiError ? error.message : porDefecto;
}

/**
 * Datos del perrito seleccionado en el mapa:
 * - El reporte: se toma de la lista ya cargada; si no está (p. ej. lo filtra un chip),
 *   se pide GET /api/reportes/:id.
 * - Sus posibles avistamientos: GET /api/reportes/:id/similares.
 * Cancela las peticiones al cambiar de perrito o cerrar la tarjeta.
 */
export function useDetalleReporte(id: Id | null, conocidos: ReportePublico[]) {
  const [detalle, setDetalle] = useState<Detalle>(VACIO);
  const [intento, setIntento] = useState(0);

  // La lista cambia con los filtros; no debe volver a disparar las peticiones.
  const conocidosRef = useRef(conocidos);
  conocidosRef.current = conocidos;

  useEffect(() => {
    if (id === null) {
      setDetalle(VACIO);
      return;
    }
    const control = new AbortController();
    const yaCargado = conocidosRef.current.find((r) => r.id === id) ?? null;
    setDetalle({ ...VACIO, reporte: yaCargado });

    if (!yaCargado) {
      api
        .get<ReportePublico>(`/reportes/${id}`, { signal: control.signal })
        .then((reporte) => setDetalle((d) => ({ ...d, reporte })))
        .catch((error: unknown) => {
          if (control.signal.aborted) return;
          setDetalle((d) => ({ ...d, errorReporte: mensajeDe(error, 'No se pudo cargar este reporte.') }));
        });
    }

    api
      .get<ReporteSimilar[]>(`/reportes/${id}/similares`, { signal: control.signal })
      .then((similares) => setDetalle((d) => ({ ...d, similares })))
      .catch((error: unknown) => {
        if (control.signal.aborted) return;
        setDetalle((d) => ({
          ...d,
          similares: [],
          errorSimilares: mensajeDe(error, 'No se pudieron buscar avistamientos parecidos.'),
        }));
      });

    return () => control.abort();
  }, [id, intento]);

  return { ...detalle, reintentar: () => setIntento((n) => n + 1) };
}
