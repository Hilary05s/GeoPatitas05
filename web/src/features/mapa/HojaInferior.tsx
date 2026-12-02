import { useRef, useState } from 'react';
import type { PointerEvent as EventoPuntero, ReactNode } from 'react';

/** Alturas a las que "encaja" la hoja. */
export type NivelHoja = 'minima' | 'media' | 'completa';

/** Altura visible de cada nivel: px fijos o fracción del alto del mapa. */
const ALTURA_MINIMA_PX = 148;
const FRACCION_MEDIA = 0.5;
const FRACCION_COMPLETA = 0.92;

/** Movimiento mínimo (px) para tomarlo como arrastre y no como toque. */
const UMBRAL_ARRASTRE = 6;

interface HojaInferiorProps {
  /** Alto del contenedor del mapa en px (la hoja vive dentro de él). */
  altoContenedor: number;
  nivel: NivelHoja;
  onNivel: (nivel: NivelHoja) => void;
  /** Nombre accesible de la hoja, p. ej. "Reportes del mapa". */
  etiqueta: string;
  children: ReactNode;
}

export function alturaDeNivel(nivel: NivelHoja, altoContenedor: number) {
  if (nivel === 'minima') return Math.min(ALTURA_MINIMA_PX, altoContenedor);
  return Math.round(altoContenedor * (nivel === 'media' ? FRACCION_MEDIA : FRACCION_COMPLETA));
}

const SIGUIENTE: Record<NivelHoja, NivelHoja> = { minima: 'media', media: 'completa', completa: 'minima' };

/**
 * Hoja inferior deslizable (solo celular), encima del mapa.
 * - Arrastra la barra para subirla o bajarla; al soltar encaja en el nivel más cercano.
 * - Tocar la barra (o Enter/Espacio con teclado) pasa al siguiente nivel.
 * z-[1000] dentro del contenedor del mapa: queda bajo el encabezado (z-1100).
 */
export function HojaInferior({ altoContenedor, nivel, onNivel, etiqueta, children }: HojaInferiorProps) {
  const [arrastre, setArrastre] = useState<number | null>(null);
  // En una ref (no solo en el estado): los eventos pueden llegar antes de que React vuelva a renderizar
  const inicio = useRef<{ y: number; altura: number; movio: boolean; actual: number } | null>(null);

  const alturaNivel = alturaDeNivel(nivel, altoContenedor);
  const altura = arrastre ?? alturaNivel;

  function alPresionar(evento: EventoPuntero<HTMLButtonElement>) {
    try {
      // Seguir recibiendo el arrastre aunque el dedo salga de la barra
      evento.currentTarget.setPointerCapture(evento.pointerId);
    } catch {
      // Algunos navegadores lo rechazan con punteros simulados; arrastrar sigue funcionando sobre la barra
    }
    inicio.current = { y: evento.clientY, altura: alturaNivel, movio: false, actual: alturaNivel };
  }

  function alMover(evento: EventoPuntero<HTMLButtonElement>) {
    const datos = inicio.current;
    if (!datos) return;
    const delta = datos.y - evento.clientY;
    if (Math.abs(delta) > UMBRAL_ARRASTRE) datos.movio = true;
    if (!datos.movio) return;
    const minimo = alturaDeNivel('minima', altoContenedor);
    const maximo = alturaDeNivel('completa', altoContenedor);
    datos.actual = Math.min(maximo, Math.max(minimo, datos.altura + delta));
    setArrastre(datos.actual);
  }

  function alSoltar() {
    const datos = inicio.current;
    inicio.current = null;
    setArrastre(null);
    if (!datos) return;
    if (!datos.movio) {
      // Fue un toque: pasar al siguiente nivel
      onNivel(SIGUIENTE[nivel]);
      return;
    }
    // Encajar en el nivel más cercano a donde se soltó
    const soltada = datos.actual;
    const niveles: NivelHoja[] = ['minima', 'media', 'completa'];
    const masCercano = niveles.reduce((mejor, n) =>
      Math.abs(alturaDeNivel(n, altoContenedor) - soltada) <
      Math.abs(alturaDeNivel(mejor, altoContenedor) - soltada)
        ? n
        : mejor,
    );
    onNivel(masCercano);
  }

  const textoBarra =
    nivel === 'completa' ? `Bajar ${etiqueta.toLowerCase()}` : `Subir ${etiqueta.toLowerCase()}`;

  return (
    <section
      aria-label={etiqueta}
      style={{ height: altura }}
      className={`absolute inset-x-0 bottom-0 z-[1000] flex flex-col rounded-t-[20px] bg-crema shadow-[0_-6px_20px_rgba(0,0,0,0.18)] ${
        arrastre === null ? 'transition-[height] duration-200 ease-out motion-reduce:transition-none' : ''
      }`}
    >
      <button
        type="button"
        aria-label={textoBarra}
        aria-expanded={nivel !== 'minima'}
        onPointerDown={alPresionar}
        onPointerMove={alMover}
        onPointerUp={alSoltar}
        onPointerCancel={() => {
          inicio.current = null;
          setArrastre(null);
        }}
        onKeyDown={(evento) => {
          if (evento.key === 'Enter' || evento.key === ' ') {
            evento.preventDefault();
            onNivel(SIGUIENTE[nivel]);
          }
        }}
        className="flex h-7 w-full flex-none cursor-grab touch-none items-center justify-center active:cursor-grabbing"
      >
        <span aria-hidden="true" className="h-1.5 w-12 rounded-full bg-linea" />
      </button>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4">{children}</div>
    </section>
  );
}
