import { useEffect, useState } from 'react';

import { api, ApiError } from '@/lib/api';

interface EstadoDatos<T> {
  datos: T | null;
  cargando: boolean;
  error: string | null;
}

/**
 * GET a la API para un bloque de Inicio. Cada bloque usa su propio hook, así que
 * si uno falla los demás se siguen mostrando.
 * Cancela la petición al salir de la página; `reintentar()` la repite.
 * `query` se compara por su contenido, no por referencia.
 */
export function useDatosApi<T>(ruta: string, query?: Record<string, string | number>, mensajeError?: string) {
  const [estado, setEstado] = useState<EstadoDatos<T>>({ datos: null, cargando: true, error: null });
  const [intento, setIntento] = useState(0);
  const claveQuery = JSON.stringify(query ?? {});

  useEffect(() => {
    const control = new AbortController();
    setEstado({ datos: null, cargando: true, error: null });

    api
      .get<T>(ruta, { query: JSON.parse(claveQuery) as Record<string, string | number>, signal: control.signal })
      .then((datos) => setEstado({ datos, cargando: false, error: null }))
      .catch((error: unknown) => {
        if (control.signal.aborted) return;
        const mensaje =
          error instanceof ApiError && error.sinConexion
            ? error.message
            : (mensajeError ?? 'No se pudo cargar esta información.');
        setEstado({ datos: null, cargando: false, error: mensaje });
      });

    return () => control.abort();
  }, [ruta, claveQuery, mensajeError, intento]);

  return { ...estado, reintentar: () => setIntento((n) => n + 1) };
}
