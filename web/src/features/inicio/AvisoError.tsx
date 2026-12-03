import { BOTON_PRIMARIO } from './estilos';

interface AvisoErrorProps {
  mensaje: string;
  onReintentar: () => void;
  /** "claro" sobre fondo blanco/crema; "oscuro" sobre la franja café. */
  tono?: 'claro' | 'oscuro';
}

/** Mensaje de error de un bloque de Inicio con botón "Reintentar". */
export function AvisoError({ mensaje, onReintentar, tono = 'claro' }: AvisoErrorProps) {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-center gap-3 text-center">
      <p className={`m-0 font-semibold ${tono === 'oscuro' ? 'text-cartel' : 'text-peligro'}`}>{mensaje}</p>
      <button type="button" onClick={onReintentar} className={BOTON_PRIMARIO}>
        Reintentar
      </button>
    </div>
  );
}
