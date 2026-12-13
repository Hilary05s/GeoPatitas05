import { useEffect, useState } from 'react';

import { api, ApiError } from '@/lib/api';
import type { Id, ReportePublico, SeguimientoPublico } from '@/types';

interface EstadoFicha {
  /** null mientras carga o si falló. */
  reporte: ReportePublico | null;
  /** El reporte no existe, no está aprobado o el id no es válido (404). */
  noEncontrado: boolean;
  errorReporte: string | null;
  /** null mientras carga. Si falla, queda [] y se llena `errorSeguimiento`. */
  seguimiento: SeguimientoPublico[] | null;
  errorSeguimiento: string | null;
}

const VACIO: EstadoFicha = {
  reporte: null,
  noEncontrado: false,
  errorReporte: null,
  seguimiento: null,
  errorSeguimiento: null,
};

/**
 * Datos de la ficha:
 *  - GET /api/reportes/:id              → ReportePublico
 *  - GET /api/reportes/:id/seguimiento  → SeguimientoPublico[]
 * Las dos peticiones van en paralelo; si el seguimiento falla, la ficha se muestra igual.
 * Cancela al salir o al cambiar de id; `reintentar()` vuelve a pedir todo.
 */
export function useFicha(id: Id | null) {
  const [estado, setEstado] = useState<EstadoFicha>(VACIO);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    if (id === null) {
      setEstado({ ...VACIO, noEncontrado: true });
      return;
    }
    const control = new AbortController();
    setEstado(VACIO);

    api
      .get<ReportePublico>(`/reportes/${id}`, { signal: control.signal })
      .then((reporte) => setEstado((e) => ({ ...e, reporte })))
      .catch((error: unknown) => {
        if (control.signal.aborted) return;
        if (error instanceof ApiError && error.status === 404) {
          setEstado((e) => ({ ...e, noEncontrado: true }));
          return;
        }
        const mensaje = error instanceof ApiError ? error.message : 'No se pudo cargar este reporte.';
        setEstado((e) => ({ ...e, errorReporte: mensaje }));
      });

    api
      .get<SeguimientoPublico[]>(`/reportes/${id}/seguimiento`, { signal: control.signal })
      .then((seguimiento) => setEstado((e) => ({ ...e, seguimiento })))
      .catch((error: unknown) => {
        if (control.signal.aborted) return;
        // Un 404 aquí ya lo cubre la petición del reporte.
        if (error instanceof ApiError && error.status === 404) return;
        setEstado((e) => ({
          ...e,
          seguimiento: [],
          errorSeguimiento: 'No se pudo cargar el seguimiento del caso.',
        }));
      });

    return () => control.abort();
  }, [id, intento]);

  return { ...estado, reintentar: () => setIntento((n) => n + 1) };
}
