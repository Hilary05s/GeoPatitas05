import { useEffect, useRef, useState } from 'react';

import { api, ApiError } from '@/lib/api';
import type { Id, TipoAviso } from '@/types';

import { BOTON_CONTORNO, BOTON_PRIMARIO } from './estilos';

type TipoModal = Extract<TipoAviso, 'ayuda' | 'atendido'>;

const TEXTOS: Record<TipoModal, { titulo: string; intro: string; etiquetaMensaje: string; ejemplo: string }> = {
  ayuda: {
    titulo: 'Quiero ayudar',
    intro: 'Déjanos tu contacto y el equipo te escribirá si hace falta apoyo con este perrito.',
    etiquetaMensaje: '¿Cómo puedes ayudar? (opcional)',
    ejemplo: 'Ej. puedo llevarle comida o ayudar con el traslado',
  },
  atendido: {
    titulo: 'Informar que ya fue atendido',
    intro: 'Cuéntanos qué pasó. El equipo lo revisará antes de cambiar el estado del caso.',
    etiquetaMensaje: '¿Qué pasó? (opcional)',
    ejemplo: 'Ej. una persona se lo llevó a la veterinaria',
  },
};

interface ModalAvisoProps {
  tipo: TipoModal;
  reporteId: Id;
  onCerrar: () => void;
}

const CAMPO =
  'min-h-11 w-full rounded-boton border border-linea bg-white px-3 py-2.5 text-[15px] text-texto';

/**
 * Formulario de "Quiero ayudar" e "Informar que ya fue atendido".
 * Envía POST /api/avisos { tipo, reporte_id, contacto, mensaje? } (endpoint pendiente en docs/API.md).
 * Usa <dialog> nativo: atrapa el foco y se cierra con Esc.
 */
export function ModalAviso({ tipo, reporteId, onCerrar }: ModalAvisoProps) {
  const dialogoRef = useRef<HTMLDialogElement>(null);
  const [contacto, setContacto] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [enviado, setEnviado] = useState(false);
  const textos = TEXTOS[tipo];

  useEffect(() => {
    const dialogo = dialogoRef.current;
    if (dialogo && !dialogo.open) dialogo.showModal();
  }, []);

  async function enviar(evento: { preventDefault(): void }) {
    evento.preventDefault();
    const contactoLimpio = contacto.trim();
    if (!contactoLimpio) {
      setError('Escribe un teléfono o correo para que el equipo pueda responderte.');
      return;
    }
    setEnviando(true);
    setError(null);
    try {
      await api.post('/avisos', {
        tipo,
        reporte_id: reporteId,
        contacto: contactoLimpio,
        mensaje: mensaje.trim() || undefined,
      });
      setEnviado(true);
    } catch (e) {
      if (e instanceof ApiError && (e.status === 404 || e.status === 405)) {
        setError('Esta función todavía no está disponible. Intenta de nuevo más tarde.');
      } else {
        setError(e instanceof ApiError ? e.message : 'No se pudo enviar. Intenta de nuevo.');
      }
    } finally {
      setEnviando(false);
    }
  }

  return (
    <dialog
      ref={dialogoRef}
      onClose={onCerrar}
      onClick={(e) => {
        if (e.target === e.currentTarget) dialogoRef.current?.close();
      }}
      aria-labelledby="titulo-aviso"
      className="m-auto w-[min(92vw,460px)] rounded-tarjeta border-0 bg-cartel p-0 text-texto shadow-[0_12px_40px_rgba(0,0,0,0.25)] backdrop:bg-tinta/50"
    >
      <div className="flex flex-col gap-4 p-6 max-sm:p-5">
        <h2 id="titulo-aviso" className="m-0 font-titulo text-2xl leading-tight font-normal text-tinta">
          {enviado ? '¡Gracias!' : textos.titulo}
        </h2>

        {enviado ? (
          <>
            <p role="status" className="m-0 text-gris-2">
              Recibimos tu aviso. El equipo de GeoPatitas lo revisará pronto.
            </p>
            <button type="button" onClick={() => dialogoRef.current?.close()} className={BOTON_PRIMARIO}>
              Cerrar
            </button>
          </>
        ) : (
          <form onSubmit={(e) => void enviar(e)} noValidate className="flex flex-col gap-4">
            <p className="m-0 text-gris-2">{textos.intro}</p>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="aviso-contacto" className="text-sm font-bold text-tinta">
                Tu teléfono o correo
              </label>
              <input
                id="aviso-contacto"
                type="text"
                autoComplete="email"
                maxLength={150}
                value={contacto}
                onChange={(e) => setContacto(e.target.value)}
                aria-invalid={error !== null && !contacto.trim()}
                aria-describedby="aviso-privacidad"
                className={CAMPO}
              />
              <p id="aviso-privacidad" className="m-0 text-[13px] text-sepia-texto">
                Solo lo ve el equipo de GeoPatitas. No se publica.
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="aviso-mensaje" className="text-sm font-bold text-tinta">
                {textos.etiquetaMensaje}
              </label>
              <textarea
                id="aviso-mensaje"
                rows={3}
                maxLength={500}
                value={mensaje}
                onChange={(e) => setMensaje(e.target.value)}
                placeholder={textos.ejemplo}
                className={CAMPO}
              />
              <p className="m-0 text-[13px] text-sepia-texto">Nunca compartas domicilios exactos.</p>
            </div>

            {error && (
              <p role="alert" className="m-0 text-sm font-semibold text-peligro">
                {error}
              </p>
            )}

            <div className="flex flex-wrap justify-end gap-3">
              <button type="button" onClick={() => dialogoRef.current?.close()} className={BOTON_CONTORNO}>
                Cancelar
              </button>
              <button type="submit" disabled={enviando} className={BOTON_PRIMARIO}>
                {enviando ? 'Enviando…' : 'Enviar'}
              </button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
