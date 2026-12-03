/**
 * Clases de botón de Inicio (réplica de .btn, .btn-lg, .btn-primary, .btn-dark y .btn-outline
 * en css/styles.css 107-126). Se repite el color en :hover porque los enlaces del tema
 * cambian a text-tinta al pasar el mouse.
 */
const BASE =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-boton border-2 border-transparent px-5 py-2.5 text-[15px] font-bold no-underline transition active:translate-y-px';

export const BOTON_GRANDE = 'min-h-12 px-6 py-3 text-base';

export const BOTON_PRIMARIO = `${BASE} bg-accion text-accion-texto hover:bg-accion-hover hover:text-accion-texto`;
export const BOTON_OSCURO = `${BASE} bg-tinta text-white hover:bg-tinta-oscura hover:text-white`;
export const BOTON_CONTORNO = `${BASE} border-tinta bg-white text-tinta hover:bg-kraft-suave hover:text-tinta`;

/** .container: ancho máximo y márgenes laterales (16 px en celular). */
export const CONTENEDOR = 'mx-auto w-full max-w-sitio px-6 max-sm:px-4';

/** .h2 */
export const TITULO_SECCION = 'm-0 font-titulo text-[clamp(26px,3.4vw,36px)] leading-[1.2] font-normal text-tinta';
