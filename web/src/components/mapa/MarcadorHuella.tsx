import type { LatLngExpression, LeafletKeyboardEvent, Marker as MarcadorLeaflet } from 'leaflet';
import { useEffect, useMemo, useRef } from 'react';
import { Marker } from 'react-leaflet';

import { crearIconoHuella } from './iconoHuella';
import type { OpcionesIconoHuella } from './iconoHuella';

interface MarcadorHuellaProps extends OpcionesIconoHuella {
  posicion: LatLngExpression;
  /** Nombre accesible (lector de pantalla) y texto al pasar el mouse. */
  etiqueta: string;
  /** Se marca con aria-pressed (p. ej. el perrito seleccionado). */
  presionado?: boolean;
  zIndexOffset?: number;
  /** Clic, toque, Enter o Espacio. */
  onActivar?: () => void;
}

/**
 * Marcador con ícono de huella, usable con teclado.
 *
 * Leaflet ya lo hace enfocable con Tab (tabindex=0, role=button), pero Enter
 * solo funciona si tiene popup. Aquí Enter y Espacio llaman a `onActivar`,
 * y se agregan aria-label y aria-pressed al elemento del ícono.
 */
export function MarcadorHuella({
  posicion,
  etiqueta,
  presionado,
  zIndexOffset,
  onActivar,
  ...opcionesIcono
}: MarcadorHuellaProps) {
  const marcadorRef = useRef<MarcadorLeaflet>(null);
  const { color, tamano, seleccionada, desplazamiento } = opcionesIcono;
  const icono = useMemo(
    () => crearIconoHuella({ color, tamano, seleccionada, desplazamiento }),
    [color, tamano, seleccionada, desplazamiento],
  );

  // Leaflet recrea el elemento al cambiar el ícono: volver a poner los atributos
  useEffect(() => {
    const elemento = marcadorRef.current?.getElement();
    if (!elemento) return;
    elemento.setAttribute('aria-label', etiqueta);
    if (presionado === undefined) elemento.removeAttribute('aria-pressed');
    else elemento.setAttribute('aria-pressed', String(presionado));
  }, [icono, etiqueta, presionado]);

  const eventos = useMemo(
    () => ({
      click: () => onActivar?.(),
      keydown: (evento: LeafletKeyboardEvent) => {
        const tecla = evento.originalEvent.key;
        if (tecla === 'Enter' || tecla === ' ') {
          evento.originalEvent.preventDefault(); // Espacio no debe hacer scroll
          onActivar?.();
        }
      },
    }),
    [onActivar],
  );

  return (
    <Marker
      ref={marcadorRef}
      position={posicion}
      icon={icono}
      title={etiqueta}
      keyboard
      zIndexOffset={zIndexOffset ?? 0}
      eventHandlers={eventos}
    />
  );
}
