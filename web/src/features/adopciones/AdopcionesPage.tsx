import { useEffect, useMemo, useState } from 'react';

import { api, ApiError } from '@/lib/api';
import type { AdopcionPublica, Edad, Sexo, Tamano } from '@/types';

import { ModalAdopcion } from './ModalAdopcion';
import { TarjetaAdopcion } from './TarjetaAdopcion';

/**
 * Página: Adopciones (/adopciones)
 * Consume GET /api/adopciones con filtros de tamaño, edad y sexo;
 * la búsqueda por texto se filtra en el navegador (ver README.md).
 */
export function AdopcionesPage() {
  const [busqueda, setBusqueda] = useState('');
  const [tamano, setTamano] = useState<Tamano | ''>('');
  const [edad, setEdad] = useState<Edad | ''>('');
  const [sexo, setSexo] = useState<Sexo | ''>('');

  const [adopciones, setAdopciones] = useState<AdopcionPublica[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);
  const [seleccionada, setSeleccionada] = useState<AdopcionPublica | null>(null);

  useEffect(() => {
    const control = new AbortController();
    setCargando(true);
    setError(null);

    api
      .get<AdopcionPublica[]>('/adopciones', {
        query: {
          tamano: tamano || undefined,
          edad: edad || undefined,
          sexo: sexo || undefined,
        },
        signal: control.signal,
      })
      .then((datos) => {
        setAdopciones(datos);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        const mensaje =
          err instanceof ApiError
            ? err.message
            : 'No se pudieron cargar las adopciones. Intenta de nuevo.';
        setError(mensaje);
      })
      .finally(() => {
        if (!control.signal.aborted) setCargando(false);
      });

    return () => control.abort();
  }, [tamano, edad, sexo, intento]);

  const adopcionesFiltradas = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    if (!texto) return adopciones;
    return adopciones.filter((perrito) => {
      const combinado = `${perrito.nombre} ${perrito.descripcion ?? ''}`.toLowerCase();
      return combinado.includes(texto);
    });
  }, [adopciones, busqueda]);

  const hayFiltrosActivos = Boolean(busqueda.trim() || tamano || edad || sexo);

  function limpiarFiltros() {
    setBusqueda('');
    setTamano('');
    setEdad('');
    setSexo('');
  }

  return (
    <section className="mx-auto flex max-w-sitio flex-col gap-7 px-6 py-12 max-sm:px-4 max-sm:py-8">
      <div className="flex flex-col gap-2">
        <h1 className="m-0 font-titulo text-[clamp(30px,4vw,40px)] leading-tight font-normal text-tinta">
          Adopciones
        </h1>
        <p className="m-0 text-gris-2">
          Perritos disponibles, publicados por la persona u organización responsable.
        </p>
      </div>

      <div
        role="search"
        aria-label="Filtrar perritos en adopción"
        className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-4 rounded-tarjeta bg-white p-5 shadow-xs"
      >
        <label className="flex flex-col gap-2 text-sm font-bold text-tinta">
          Buscar
          <input
            type="search"
            value={busqueda}
            onChange={(evento) => setBusqueda(evento.target.value)}
            placeholder="Nombre o descripción"
            className="min-h-11 rounded-boton border border-linea bg-white px-3.5 py-2.5 text-[15px] font-normal text-texto placeholder:text-gris"
          />
        </label>

        <label className="flex flex-col gap-2 text-sm font-bold text-tinta">
          Tamaño
          <select
            value={tamano}
            onChange={(evento) => setTamano(evento.target.value as Tamano | '')}
            className="min-h-11 rounded-boton border border-linea bg-white px-3.5 py-2.5 text-[15px] font-normal text-texto"
          >
            <option value="">Todos</option>
            <option value="pequeno">Pequeño</option>
            <option value="mediano">Mediano</option>
            <option value="grande">Grande</option>
          </select>
        </label>

        <label className="flex flex-col gap-2 text-sm font-bold text-tinta">
          Edad
          <select
            value={edad}
            onChange={(evento) => setEdad(evento.target.value as Edad | '')}
            className="min-h-11 rounded-boton border border-linea bg-white px-3.5 py-2.5 text-[15px] font-normal text-texto"
          >
            <option value="">Todas</option>
            <option value="cachorro">Cachorro</option>
            <option value="adulto">Adulto</option>
            <option value="mayor">Mayor</option>
          </select>
        </label>

        <label className="flex flex-col gap-2 text-sm font-bold text-tinta">
          Sexo
          <select
            value={sexo}
            onChange={(evento) => setSexo(evento.target.value as Sexo | '')}
            className="min-h-11 rounded-boton border border-linea bg-white px-3.5 py-2.5 text-[15px] font-normal text-texto"
          >
            <option value="">Todos</option>
            <option value="hembra">Hembra</option>
            <option value="macho">Macho</option>
            <option value="desconocido">Desconocido</option>
          </select>
        </label>
      </div>

      {cargando && (
        <div
          aria-live="polite"
          className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-6"
        >
          {Array.from({ length: 4 }).map((_, indice) => (
            <div
              key={indice}
              aria-hidden="true"
              className="h-[460px] animate-pulse rounded-[10px] border border-kraft bg-cartel p-4"
            >
              <div className="flex size-full flex-col items-center gap-3 rounded-[6px] border border-kraft-interior p-4">
                <div className="h-7 w-40 rounded bg-kraft-suave" />
                <div className="h-[190px] w-full rounded bg-kraft-suave" />
                <div className="h-7 w-28 rounded bg-kraft-suave" />
                <div className="h-4 w-36 rounded bg-kraft-suave" />
                <div className="h-12 w-full rounded bg-kraft-suave" />
                <div className="mt-auto h-11 w-full rounded-boton bg-kraft-suave" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!cargando && error && (
        <div
          role="alert"
          className="flex flex-col items-center gap-3 rounded-tarjeta border border-linea bg-white px-6 py-10 text-center"
        >
          <p className="m-0 font-semibold text-peligro">{error}</p>
          <button
            type="button"
            onClick={() => setIntento((actual) => actual + 1)}
            className="inline-flex min-h-11 items-center justify-center rounded-boton bg-accion px-5 py-2.5 text-[15px] font-bold text-accion-texto transition hover:bg-accion-hover"
          >
            Reintentar
          </button>
        </div>
      )}

      {!cargando && !error && adopcionesFiltradas.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-10 text-center">
          <p className="m-0 text-gris-2">No hay perritos con esos filtros.</p>
          {hayFiltrosActivos && (
            <button
              type="button"
              onClick={limpiarFiltros}
              className="inline-flex min-h-11 items-center justify-center rounded-boton border border-linea bg-white px-5 py-2.5 text-sm font-bold text-tinta transition hover:bg-kraft-suave"
            >
              Limpiar filtros
            </button>
          )}
        </div>
      )}

      {!cargando && !error && adopcionesFiltradas.length > 0 && (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-6">
          {adopcionesFiltradas.map((adopcion) => (
            <TarjetaAdopcion
              key={adopcion.id}
              adopcion={adopcion}
              onConocerMas={setSeleccionada}
            />
          ))}
        </div>
      )}

      {seleccionada && (
        <ModalAdopcion adopcion={seleccionada} onCerrar={() => setSeleccionada(null)} />
      )}
    </section>
  );
}
