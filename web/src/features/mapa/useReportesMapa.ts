import { useEffect, useState } from 'react';

import { api, ApiError } from '@/lib/api';
import type { EstadoCaso, ReportePublico } from '@/types';

import { MAX_PAGINAS, REPORTES_POR_PAGINA } from './constantes';

interface EstadoCarga {
  reportes: ReportePublico[];
  cargando: boolean;
  error: string | null;
}

/**
 * Carga TODOS los reportes aprobados para el mapa (GET /api/reportes),
 * pidiendo páginas de 100 hasta que llegue una incompleta.
 * `estado` filtra en la API (?estado=). Cancela la petición anterior si cambia.
 * `reintentar()` vuelve a pedir los datos.
 */
export function useReportesMapa(estado: EstadoCaso | null) {
  const [datos, setDatos] = useState<EstadoCarga>({ reportes: [], cargando: true, error: null });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const control = new AbortController();
    setDatos((anterior) => ({ ...anterior, cargando: true, error: null }));

    (async () => {
      const todos: ReportePublico[] = [];
      for (let pagina = 1; pagina <= MAX_PAGINAS; pagina++) {
        const lote = await api.get<ReportePublico[]>('/reportes', {
          query: { estado: estado ?? undefined, limite: REPORTES_POR_PAGINA, pagina },
          signal: control.signal,
        });
        todos.push(...lote);
        if (lote.length < REPORTES_POR_PAGINA) break;
      }
      return todos;
    })()
      .then((reportes) => setDatos({ reportes, cargando: false, error: null }))
      .catch((error: unknown) => {
        if (control.signal.aborted) return;
        const mensaje =
          error instanceof ApiError ? error.message : 'No se pudieron cargar los reportes. Intenta de nuevo.';
        setDatos({ reportes: [], cargando: false, error: mensaje });
      });

    return () => control.abort();
  }, [estado, intento]);

  return { ...datos, reintentar: () => setIntento((n) => n + 1) };
}
