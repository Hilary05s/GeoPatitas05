import { useEffect, useState } from 'react';

/** Mismo corte que `max-sm:` de Tailwind (menos de 640 px). */
const CONSULTA_MOVIL = '(max-width: 639.98px)';

/** true en pantallas de celular. Se actualiza al girar o cambiar el tamaño. */
export function useEsMovil() {
  const [esMovil, setEsMovil] = useState(() => window.matchMedia(CONSULTA_MOVIL).matches);

  useEffect(() => {
    const consulta = window.matchMedia(CONSULTA_MOVIL);
    const alCambiar = () => setEsMovil(consulta.matches);
    consulta.addEventListener('change', alCambiar);
    return () => consulta.removeEventListener('change', alCambiar);
  }, []);

  return esMovil;
}

/**
 * Alto en px del encabezado del sitio (es `sticky`), para que el mapa ocupe
 * el resto de la pantalla en el celular. Solo lo LEE: no modifica el layout.
 */
export function useAltoEncabezado() {
  const [alto, setAlto] = useState(0);

  useEffect(() => {
    const encabezado = document.querySelector('header');
    if (!encabezado) return;
    const medir = () => setAlto(encabezado.getBoundingClientRect().height);
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(encabezado);
    return () => observador.disconnect();
  }, []);

  return alto;
}
