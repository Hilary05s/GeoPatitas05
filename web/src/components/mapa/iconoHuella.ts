import L from 'leaflet';

/**
 * Ícono de huella para los marcadores del mapa (en lugar del ícono por defecto
 * de Leaflet). Mismo diseño que `.pin` de css/styles.css: círculo de color
 * con borde blanco, huella blanca al centro y sombra.
 *
 *   <Marker position={...} icon={crearIconoHuella({ color: 'var(--color-ayuda-pin)' })} />
 */
export interface OpcionesIconoHuella {
  /** Color de fondo: cualquier color CSS, p. ej. 'var(--color-ayuda-pin)' o '#7c3aed'. */
  color: string;
  /** Diámetro en px (sin seleccionar). Por defecto 44, como en el diseño. */
  tamano?: number;
  /** Seleccionada: se ve 25 % más grande y con un aro del mismo color. */
  seleccionada?: boolean;
  /**
   * Corrimiento SOLO visual del dibujo, en píxeles [x, y]: el marcador sigue
   * en su coordenada (el centro de la zona). Sirve para que varias huellas de
   * la misma zona no se encimen, igual con cualquier zoom.
   */
  desplazamiento?: readonly [number, number];
}

/** Huella del logo (mismo trazo que src/layout/IconoHuella.tsx). */
const SVG_HUELLA = `
  <svg width="100%" height="100%" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
       stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <circle cx="5.5" cy="10" r="2" />
    <circle cx="9.5" cy="5.5" r="2" />
    <circle cx="14.5" cy="5.5" r="2" />
    <circle cx="18.5" cy="10" r="2" />
    <path d="M12 11c-3 0-6 3.5-6 6.5 0 1.8 1.4 2.5 3 2.5 1.2 0 2-.6 3-.6s1.8.6 3 .6c1.6 0 3-.7 3-2.5C18 14.5 15 11 12 11z" />
  </svg>`;

const ESCALA_SELECCIONADA = 1.25;

/** Solo caracteres válidos en un color CSS: evita inyectar HTML/CSS en el ícono. */
const COLOR_SEGURO = /^[#(),.%\w\s-]+$/;

// Los íconos se reutilizan: así react-leaflet no recrea el DOM del marcador en cada render.
const cache = new Map<string, L.DivIcon>();

export function crearIconoHuella({
  color,
  tamano = 44,
  seleccionada = false,
  desplazamiento = [0, 0],
}: OpcionesIconoHuella): L.DivIcon {
  const [dx, dy] = desplazamiento.map(Math.round) as [number, number];
  const clave = `${color}|${tamano}|${seleccionada}|${dx},${dy}`;
  const existente = cache.get(clave);
  if (existente) return existente;

  const fondo = COLOR_SEGURO.test(color) ? color : 'gray';
  const diametro = Math.round(seleccionada ? tamano * ESCALA_SELECCIONADA : tamano);
  const huella = Math.round(diametro * 0.45);
  const aro = seleccionada ? `0 0 0 3px ${fondo}, ` : '';

  const html = `
    <span style="
      display:flex; align-items:center; justify-content:center;
      width:${diametro}px; height:${diametro}px; box-sizing:border-box;
      border-radius:50%; border:3px solid #fff; background:${fondo}; color:#fff;
      box-shadow:${aro}0 2px 8px rgba(0,0,0,0.25);
    ">
      <span style="display:flex; width:${huella}px; height:${huella}px;">${SVG_HUELLA}</span>
    </span>`;

  const icono = L.divIcon({
    html,
    // Sin la clase por defecto "leaflet-div-icon" (que pone fondo y borde blancos).
    // Leaflet hace el ícono enfocable (tabindex=0, role=button): contorno visible al usar teclado.
    className:
      'huella-mapa rounded-full focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tinta',
    iconSize: [diametro, diametro],
    // El ancla es el punto del ícono que cae sobre la coordenada: moverla corre el dibujo
    iconAnchor: [diametro / 2 - dx, diametro / 2 - dy],
    // Si luego se agrega un Tooltip o Popup, sale arriba de la huella
    tooltipAnchor: [dx, dy - diametro / 2],
    popupAnchor: [dx, dy - diametro / 2],
  });

  cache.set(clave, icono);
  return icono;
}
