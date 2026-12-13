/** Clases de botón de la ficha (mismas que Inicio, copiadas para no depender de otra carpeta). */
const BASE =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-boton border-2 border-transparent px-5 py-2.5 text-[15px] font-bold no-underline transition active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60';

export const BOTON_PRIMARIO = `${BASE} bg-accion text-accion-texto hover:bg-accion-hover hover:text-accion-texto`;
export const BOTON_OSCURO = `${BASE} bg-tinta text-white hover:bg-tinta-oscura hover:text-white`;
export const BOTON_CONTORNO = `${BASE} border-tinta bg-white text-tinta hover:bg-kraft-suave hover:text-tinta`;

export const CONTENEDOR = 'mx-auto w-full max-w-sitio px-6 max-sm:px-4';
