import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';

import { IconoHuella } from '@/layout/IconoHuella';
import { api, ApiError } from '@/lib/api';
import {
  ETIQUETA_COLOR_PELO,
  ETIQUETA_SENA,
  ETIQUETA_SEXO,
  ETIQUETA_TAMANO,
} from '@/lib/etiquetas';
import type { ColorPelo, Id, Salud, Sena, Sexo, Tamano, Zona } from '@/types';

import { prepararFoto } from './limpiarFoto';
import { MapaSelectorZona } from './MapaSelectorZona';
import { ReporteEnviado } from './ReporteEnviado';
import type { RespuestaCrearReporte } from './ReporteEnviado';

const COLORES_PELO: ColorPelo[] = [
  'negro',
  'blanco',
  'cafe',
  'gris',
  'dorado',
  'manchado',
  'otro',
];

const MUESTRA_COLOR_PELO: Record<ColorPelo, string> = {
  negro: 'bg-neutral-900 border-neutral-900',
  blanco: 'bg-white border-linea',
  cafe: 'bg-amber-900 border-amber-950',
  gris: 'bg-neutral-400 border-neutral-500',
  dorado: 'bg-amber-400 border-amber-500',
  manchado: 'bg-gradient-to-tr from-neutral-900 via-white to-amber-800 border-linea',
  otro: 'bg-gradient-to-tr from-amber-300 via-emerald-300 to-sky-300 border-linea',
};

const TAMANOS: Tamano[] = ['pequeno', 'mediano', 'grande'];

const SEXOS: Sexo[] = ['hembra', 'macho', 'desconocido'];

const SENAS: Sena[] = [
  'collar',
  'cojea',
  'mancha_visible',
  'oreja_caida',
  'sin_cola',
  'herida_visible',
  'ropa',
  'otra',
];

const OPCIONES_SALUD: { valor: Salud; etiqueta: string }[] = [
  { valor: 'sano', etiqueta: 'Parece sano' },
  { valor: 'herido', etiqueta: 'Herido' },
  { valor: 'enfermo', etiqueta: 'Enfermo' },
  { valor: 'desnutrido', etiqueta: 'Desnutrido' },
  { valor: 'en_peligro', etiqueta: 'En peligro' },
];

function capitalizar(texto: string): string {
  return texto ? texto[0].toUpperCase() + texto.slice(1) : texto;
}

function etiquetaSexoOpcion(valor: Sexo): string {
  return valor === 'desconocido' ? 'No sé' : ETIQUETA_SEXO[valor];
}

function fechaHoyIso(): string {
  const hoy = new Date();
  const mm = String(hoy.getMonth() + 1).padStart(2, '0');
  const dd = String(hoy.getDate()).padStart(2, '0');
  return `${hoy.getFullYear()}-${mm}-${dd}`;
}

function extraerErroresCampos(datos: unknown): Record<string, string> {
  if (!datos || typeof datos !== 'object') return {};
  const campos = (datos as { campos?: unknown }).campos;
  if (!campos || typeof campos !== 'object') return {};
  const resultado: Record<string, string> = {};
  for (const [clave, valor] of Object.entries(campos as Record<string, unknown>)) {
    if (typeof valor === 'string') resultado[clave] = valor;
  }
  return resultado;
}

/**
 * Página: Reportar un perrito (/reportar)
 * - Obtiene zonas con GET /api/zonas.
 * - Envía POST /api/reportes (FormData si hay foto, JSON si no).
 * - Incluye color_pelo, tamano, sexo y senas para posibles avistamientos.
 * - Nunca pide ni envía coordenadas exactas ni domicilios.
 */
export function ReportarPage() {
  const [zonas, setZonas] = useState<Zona[]>([]);
  const [cargandoZonas, setCargandoZonas] = useState(true);
  const [errorZonas, setErrorZonas] = useState<string | null>(null);
  const [intentoZonas, setIntentoZonas] = useState(0);

  const [nombre, setNombre] = useState('');
  const [razaAprox, setRazaAprox] = useState('');
  const [colorPelo, setColorPelo] = useState<ColorPelo | null>(null);
  const [color, setColor] = useState('');
  const [zonaId, setZonaId] = useState<Id | null>(null);
  const [tamano, setTamano] = useState<Tamano>('mediano');
  const [sexo, setSexo] = useState<Sexo>('desconocido');
  const [senas, setSenas] = useState<Sena[]>([]);
  const [salud, setSalud] = useState<Salud>('sano');
  const [esCachorro, setEsCachorro] = useState(false);
  const [fechaAvistamiento, setFechaAvistamiento] = useState(fechaHoyIso);
  const [descripcion, setDescripcion] = useState('');
  const [contacto, setContacto] = useState('');

  const [foto, setFoto] = useState<File | null>(null);
  const [vistaPreviaFoto, setVistaPreviaFoto] = useState<string | null>(null);
  const [procesandoFoto, setProcesandoFoto] = useState(false);

  const [erroresCampo, setErroresCampo] = useState<Record<string, string>>({});
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState<RespuestaCrearReporte | null>(null);

  const inputGaleriaRef = useRef<HTMLInputElement>(null);
  const inputCamaraRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const control = new AbortController();
    setCargandoZonas(true);
    setErrorZonas(null);

    api
      .get<Zona[]>('/zonas', { signal: control.signal })
      .then((datos) => {
        setZonas(datos.filter((z) => z.activa === 1));
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        const mensaje =
          err instanceof ApiError
            ? err.message
            : 'No se pudieron cargar las zonas. Intenta de nuevo.';
        setErrorZonas(mensaje);
      })
      .finally(() => {
        if (!control.signal.aborted) setCargandoZonas(false);
      });

    return () => control.abort();
  }, [intentoZonas]);

  useEffect(() => {
    if (!foto) {
      setVistaPreviaFoto(null);
      return;
    }
    const url = URL.createObjectURL(foto);
    setVistaPreviaFoto(url);
    return () => URL.revokeObjectURL(url);
  }, [foto]);

  function limpiarError(campo: string) {
    setErroresCampo((actual) => {
      if (!(campo in actual)) return actual;
      const copia = { ...actual };
      delete copia[campo];
      return copia;
    });
  }

  function alternarSena(sena: Sena) {
    setSenas((actual) =>
      actual.includes(sena) ? actual.filter((item) => item !== sena) : [...actual, sena],
    );
    limpiarError('senas');
  }

  async function manejarCambioFoto(evento: ChangeEvent<HTMLInputElement>) {
    const archivo = evento.target.files?.[0];
    evento.target.value = '';
    if (!archivo) return;

    setProcesandoFoto(true);
    limpiarError('foto');

    const resultado = await prepararFoto(archivo);
    setProcesandoFoto(false);

    if (!resultado.ok) {
      setFoto(null);
      setErroresCampo((actual) => ({ ...actual, foto: resultado.error }));
      return;
    }

    setFoto(resultado.archivo);
  }

  function quitarFoto() {
    setFoto(null);
    limpiarError('foto');
    if (inputGaleriaRef.current) inputGaleriaRef.current.value = '';
    if (inputCamaraRef.current) inputCamaraRef.current.value = '';
  }

  function validarFormulario(): Record<string, string> {
    const nuevos: Record<string, string> = {};
    if (!colorPelo) {
      nuevos.color_pelo = 'Elige el color de pelo principal del perrito.';
    }
    if (!zonaId) {
      nuevos.zona_id = 'Elige una zona aproximada en la lista o en el mapa.';
    }
    if (!tamano) {
      nuevos.tamano = 'Elige el tamaño aproximado del perrito.';
    }
    if (!fechaAvistamiento) {
      nuevos.fecha_avistamiento = 'Indica cuándo viste al perrito.';
    }
    return nuevos;
  }

  async function manejarEnvio(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErrorGeneral(null);

    const locales = validarFormulario();
    if (Object.keys(locales).length > 0) {
      setErroresCampo(locales);
      return;
    }

    if (!colorPelo || !zonaId) return;

    setErroresCampo({});
    setEnviando(true);

    try {
      let cuerpo: FormData | Record<string, unknown>;

      if (foto) {
        const formData = new FormData();
        formData.append('zona_id', String(zonaId));
        formData.append('color_pelo', colorPelo);
        if (color.trim()) formData.append('color', color.trim());
        formData.append('tamano', tamano);
        formData.append('sexo', sexo);
        for (const sena of senas) {
          formData.append('senas', sena);
        }
        if (nombre.trim()) formData.append('nombre', nombre.trim());
        if (razaAprox.trim()) formData.append('raza_aprox', razaAprox.trim());
        formData.append('es_cachorro', esCachorro ? '1' : '0');
        formData.append('salud', salud);
        if (descripcion.trim()) formData.append('descripcion', descripcion.trim());
        formData.append('fecha_avistamiento', fechaAvistamiento);
        if (contacto.trim()) formData.append('contacto', contacto.trim());
        formData.append('foto', foto);
        cuerpo = formData;
      } else {
        cuerpo = {
          zona_id: zonaId,
          color_pelo: colorPelo,
          ...(color.trim() ? { color: color.trim() } : {}),
          tamano,
          sexo,
          senas,
          ...(nombre.trim() ? { nombre: nombre.trim() } : {}),
          ...(razaAprox.trim() ? { raza_aprox: razaAprox.trim() } : {}),
          es_cachorro: esCachorro ? 1 : 0,
          salud,
          ...(descripcion.trim() ? { descripcion: descripcion.trim() } : {}),
          fecha_avistamiento: fechaAvistamiento,
          ...(contacto.trim() ? { contacto: contacto.trim() } : {}),
        };
      }

      const respuesta = await api.post<RespuestaCrearReporte>('/reportes', cuerpo);
      setEnviado(respuesta);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        const campos = extraerErroresCampos(err.datos);
        if (Object.keys(campos).length > 0) setErroresCampo(campos);
        setErrorGeneral(err.message);
      } else {
        setErrorGeneral('No se pudo enviar el reporte. Intenta de nuevo.');
      }
    } finally {
      setEnviando(false);
    }
  }

  function reiniciarFormulario() {
    setNombre('');
    setRazaAprox('');
    setColorPelo(null);
    setColor('');
    setZonaId(null);
    setTamano('mediano');
    setSexo('desconocido');
    setSenas([]);
    setSalud('sano');
    setEsCachorro(false);
    setFechaAvistamiento(fechaHoyIso());
    setDescripcion('');
    setContacto('');
    setFoto(null);
    setErroresCampo({});
    setErrorGeneral(null);
    setEnviado(null);
  }

  if (enviado) {
    return <ReporteEnviado respuesta={enviado} onNuevoReporte={reiniciarFormulario} />;
  }

  const hoyIso = fechaHoyIso();

  return (
    <section className="mx-auto flex max-w-sitio flex-wrap items-start gap-6 px-6 pt-8 pb-16 max-sm:px-4 max-sm:pt-6">
      <form
        onSubmit={manejarEnvio}
        noValidate
        className="flex min-w-0 flex-[999_1_540px] flex-col gap-5 rounded-tarjeta bg-white p-9 shadow-xs max-sm:p-5"
      >
        <h1 className="m-0 font-titulo text-[clamp(28px,4vw,38px)] leading-tight font-normal text-tinta">
          Reportar un perrito
        </h1>

        <div className="flex flex-col gap-3 rounded-[18px] border-2 border-dashed border-marca bg-menta/50 p-5 max-sm:p-4">
          <div className="flex flex-wrap items-center gap-3.5">
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-marca"
            >
              <IconoHuella />
            </span>

            <div className="flex min-w-[180px] flex-1 flex-col gap-0.5">
              <strong className="text-[15px] text-tinta">Fotografía (opcional)</strong>
              <span className="text-sm text-gris-2">
                No necesitas una foto para reportar. Tu aviso es igual de valioso.
              </span>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <label className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-boton border-2 border-marca bg-white px-4 py-2 text-sm font-bold text-marca transition focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-accion hover:bg-menta">
                Elegir imagen
                <input
                  ref={inputGaleriaRef}
                  type="file"
                  name="foto"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={manejarCambioFoto}
                  className="sr-only"
                />
              </label>

              <label className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-boton border-2 border-transparent bg-marca px-4 py-2 text-sm font-bold text-white transition focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-accion hover:bg-tinta">
                Tomar foto
                <input
                  ref={inputCamaraRef}
                  type="file"
                  name="fotoCamara"
                  accept="image/jpeg,image/png,image/webp"
                  capture="environment"
                  onChange={manejarCambioFoto}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          {procesandoFoto && (
            <p className="m-0 text-sm text-gris-2">Preparando imagen sin datos de ubicación…</p>
          )}

          {vistaPreviaFoto && foto && (
            <div className="flex flex-wrap items-center gap-3 rounded-boton bg-white p-2.5">
              <img
                src={vistaPreviaFoto}
                alt="Vista previa de la foto seleccionada"
                className="size-16 rounded-[8px] border border-linea object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="m-0 truncate text-sm font-semibold text-tinta">{foto.name}</p>
                <p className="m-0 text-xs text-gris">
                  {(foto.size / 1024).toFixed(0)} KB · Sin datos GPS
                </p>
              </div>
              <button
                type="button"
                onClick={quitarFoto}
                className="inline-flex min-h-11 items-center rounded-boton border border-linea bg-white px-3.5 py-2 text-sm font-bold text-peligro transition hover:bg-crema"
              >
                Quitar
              </button>
            </div>
          )}

          {erroresCampo.foto && (
            <p role="alert" className="m-0 text-sm font-semibold text-peligro">
              {erroresCampo.foto}
            </p>
          )}
        </div>

        <fieldset
          aria-invalid={Boolean(erroresCampo.color_pelo)}
          aria-describedby={erroresCampo.color_pelo ? 'error-color-pelo' : 'ayuda-color-pelo'}
          className="m-0 flex flex-col gap-2 border-0 p-0"
        >
          <legend className="mb-1 text-sm font-bold text-tinta">Color de pelo *</legend>
          <p id="ayuda-color-pelo" className="m-0 text-xs text-gris-2">
            Ayuda a encontrar posibles avistamientos del mismo perrito en el mapa.
          </p>
          <div className="flex flex-wrap gap-2">
            {COLORES_PELO.map((valor) => {
              const seleccionado = colorPelo === valor;
              return (
                <label
                  key={valor}
                  className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-semibold transition focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-accion ${
                    seleccionado
                      ? 'border-tinta bg-kraft-suave text-tinta'
                      : erroresCampo.color_pelo
                        ? 'border-peligro bg-white text-texto hover:bg-crema'
                        : 'border-linea bg-white text-texto hover:bg-crema'
                  }`}
                >
                  <input
                    type="radio"
                    name="color_pelo"
                    value={valor}
                    checked={seleccionado}
                    onChange={() => {
                      setColorPelo(valor);
                      limpiarError('color_pelo');
                    }}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`size-4 shrink-0 rounded-full border ${MUESTRA_COLOR_PELO[valor]}`}
                  />
                  {capitalizar(ETIQUETA_COLOR_PELO[valor])}
                </label>
              );
            })}
          </div>
          {erroresCampo.color_pelo && (
            <span id="error-color-pelo" role="alert" className="text-xs font-semibold text-peligro">
              {erroresCampo.color_pelo}
            </span>
          )}
        </fieldset>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-2 text-sm font-bold text-tinta">
            Detalle del color (opcional)
            <input
              type="text"
              name="color"
              value={color}
              maxLength={60}
              aria-invalid={Boolean(erroresCampo.color)}
              onChange={(evento) => {
                setColor(evento.target.value);
                limpiarError('color');
              }}
              placeholder="Ej. café con patas blancas"
              className={`min-h-11 rounded-boton border bg-white px-3.5 py-2.5 text-[15px] font-normal text-texto placeholder:text-gris ${
                erroresCampo.color ? 'border-peligro' : 'border-linea'
              }`}
            />
            {erroresCampo.color && (
              <span className="text-xs font-semibold text-peligro">{erroresCampo.color}</span>
            )}
          </label>

          <label className="flex flex-col gap-2 text-sm font-bold text-tinta">
            Zona donde fue visto *
            <select
              name="zona_id"
              required
              value={zonaId ?? ''}
              aria-invalid={Boolean(erroresCampo.zona_id)}
              onChange={(evento) => {
                const valor = evento.target.value;
                setZonaId(valor ? Number(valor) : null);
                limpiarError('zona_id');
              }}
              className={`min-h-11 rounded-boton border bg-white px-3.5 py-2.5 text-[15px] font-normal text-texto ${
                erroresCampo.zona_id ? 'border-peligro' : 'border-linea'
              }`}
            >
              <option value="">{cargandoZonas ? 'Cargando zonas…' : 'Selecciona una zona'}</option>
              {zonas.map((zona) => (
                <option key={zona.id} value={zona.id}>
                  {zona.nombre}
                </option>
              ))}
            </select>
            {erroresCampo.zona_id && (
              <span className="text-xs font-semibold text-peligro">{erroresCampo.zona_id}</span>
            )}
          </label>

          <label className="flex flex-col gap-2 text-sm font-bold text-tinta">
            Nombre (opcional)
            <input
              type="text"
              name="nombre"
              value={nombre}
              maxLength={60}
              onChange={(evento) => {
                setNombre(evento.target.value);
                limpiarError('nombre');
              }}
              placeholder="Si lo conoces"
              className="min-h-11 rounded-boton border border-linea bg-white px-3.5 py-2.5 text-[15px] font-normal text-texto placeholder:text-gris"
            />
            {erroresCampo.nombre && (
              <span className="text-xs font-semibold text-peligro">{erroresCampo.nombre}</span>
            )}
          </label>

          <label className="flex flex-col gap-2 text-sm font-bold text-tinta">
            Raza aproximada (opcional)
            <input
              type="text"
              name="raza_aprox"
              value={razaAprox}
              maxLength={60}
              onChange={(evento) => {
                setRazaAprox(evento.target.value);
                limpiarError('raza_aprox');
              }}
              placeholder="Ej. mestizo"
              className="min-h-11 rounded-boton border border-linea bg-white px-3.5 py-2.5 text-[15px] font-normal text-texto placeholder:text-gris"
            />
            {erroresCampo.raza_aprox && (
              <span className="text-xs font-semibold text-peligro">{erroresCampo.raza_aprox}</span>
            )}
          </label>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
            <legend className="mb-1 text-sm font-bold text-tinta">Tamaño *</legend>
            <div className="flex flex-wrap gap-2">
              {TAMANOS.map((valor) => {
                const seleccionado = tamano === valor;
                return (
                  <label
                    key={valor}
                    className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-[15px] font-medium transition focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-accion ${
                      seleccionado
                        ? 'border-tinta bg-kraft-suave text-tinta'
                        : 'border-linea bg-white text-texto hover:bg-crema'
                    }`}
                  >
                    <input
                      type="radio"
                      name="tamano"
                      value={valor}
                      checked={seleccionado}
                      onChange={() => {
                        setTamano(valor);
                        limpiarError('tamano');
                      }}
                      className="accent-marca"
                    />
                    {capitalizar(ETIQUETA_TAMANO[valor])}
                  </label>
                );
              })}
            </div>
            {erroresCampo.tamano && (
              <span className="text-xs font-semibold text-peligro">{erroresCampo.tamano}</span>
            )}
          </fieldset>

          <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
            <legend className="mb-1 text-sm font-bold text-tinta">Sexo (opcional)</legend>
            <div className="flex flex-wrap gap-2">
              {SEXOS.map((valor) => {
                const seleccionado = sexo === valor;
                return (
                  <label
                    key={valor}
                    className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-[15px] font-medium transition focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-accion ${
                      seleccionado
                        ? 'border-tinta bg-kraft-suave text-tinta'
                        : 'border-linea bg-white text-texto hover:bg-crema'
                    }`}
                  >
                    <input
                      type="radio"
                      name="sexo"
                      value={valor}
                      checked={seleccionado}
                      onChange={() => {
                        setSexo(valor);
                        limpiarError('sexo');
                      }}
                      className="accent-marca"
                    />
                    {etiquetaSexoOpcion(valor)}
                  </label>
                );
              })}
            </div>
            {erroresCampo.sexo && (
              <span className="text-xs font-semibold text-peligro">{erroresCampo.sexo}</span>
            )}
          </fieldset>
        </div>

        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
          <legend className="mb-1 text-sm font-bold text-tinta">
            Señas particulares (opcional)
          </legend>
          <div className="flex flex-wrap gap-2">
            {SENAS.map((sena) => {
              const marcada = senas.includes(sena);
              return (
                <label
                  key={sena}
                  className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-accion ${
                    marcada
                      ? 'border-marca bg-menta text-tinta font-semibold'
                      : 'border-linea bg-white text-texto hover:bg-crema'
                  }`}
                >
                  <input
                    type="checkbox"
                    name="senas"
                    value={sena}
                    checked={marcada}
                    onChange={() => alternarSena(sena)}
                    className="size-4 accent-marca"
                  />
                  {ETIQUETA_SENA[sena]}
                </label>
              );
            })}
          </div>
          {erroresCampo.senas && (
            <span className="text-xs font-semibold text-peligro">{erroresCampo.senas}</span>
          )}
        </fieldset>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-2 text-sm font-bold text-tinta">
            Estado de salud aparente
            <select
              name="salud"
              value={salud}
              onChange={(evento) => {
                setSalud(evento.target.value as Salud);
                limpiarError('salud');
              }}
              className="min-h-11 rounded-boton border border-linea bg-white px-3.5 py-2.5 text-[15px] font-normal text-texto"
            >
              {OPCIONES_SALUD.map((opcion) => (
                <option key={opcion.valor} value={opcion.valor}>
                  {opcion.etiqueta}
                </option>
              ))}
            </select>
            {erroresCampo.salud && (
              <span className="text-xs font-semibold text-peligro">{erroresCampo.salud}</span>
            )}
          </label>

          <label className="flex flex-col gap-2 text-sm font-bold text-tinta">
            Fecha del avistamiento *
            <input
              type="date"
              name="fecha_avistamiento"
              required
              value={fechaAvistamiento}
              max={hoyIso}
              aria-invalid={Boolean(erroresCampo.fecha_avistamiento)}
              onChange={(evento) => {
                setFechaAvistamiento(evento.target.value);
                limpiarError('fecha_avistamiento');
              }}
              className={`min-h-11 rounded-boton border bg-white px-3.5 py-2.5 text-[15px] font-normal text-texto ${
                erroresCampo.fecha_avistamiento ? 'border-peligro' : 'border-linea'
              }`}
            />
            {erroresCampo.fecha_avistamiento && (
              <span className="text-xs font-semibold text-peligro">
                {erroresCampo.fecha_avistamiento}
              </span>
            )}
          </label>
        </div>

        <label className="inline-flex min-h-11 w-fit cursor-pointer items-center gap-2.5 text-sm font-semibold text-tinta">
          <input
            type="checkbox"
            name="es_cachorro"
            checked={esCachorro}
            onChange={(evento) => setEsCachorro(evento.target.checked)}
            className="size-4 accent-marca"
          />
          Es cachorro
        </label>

        <label className="flex flex-col gap-2 text-sm font-bold text-tinta">
          Características particulares y descripción
          <textarea
            name="descripcion"
            rows={4}
            maxLength={2000}
            value={descripcion}
            onChange={(evento) => {
              setDescripcion(evento.target.value);
              limpiarError('descripcion');
            }}
            placeholder="Collar, cicatrices, comportamiento… (no incluyas domicilios exactos)"
            className="resize-y rounded-boton border border-linea bg-white px-3.5 py-2.5 text-[15px] font-normal text-texto placeholder:text-gris"
          />
          {erroresCampo.descripcion && (
            <span className="text-xs font-semibold text-peligro">{erroresCampo.descripcion}</span>
          )}
        </label>

        <label className="flex flex-col gap-2 text-sm font-bold text-tinta">
          Tu contacto (opcional, no se publica)
          <input
            type="text"
            name="contacto"
            maxLength={150}
            value={contacto}
            onChange={(evento) => {
              setContacto(evento.target.value);
              limpiarError('contacto');
            }}
            placeholder="Teléfono o correo"
            className="min-h-11 rounded-boton border border-linea bg-white px-3.5 py-2.5 text-[15px] font-normal text-texto placeholder:text-gris"
          />
          {erroresCampo.contacto && (
            <span className="text-xs font-semibold text-peligro">{erroresCampo.contacto}</span>
          )}
        </label>

        {errorGeneral && (
          <p
            role="alert"
            className="m-0 rounded-boton border border-peligro/30 bg-ayuda-fondo px-4 py-3 text-sm font-semibold text-peligro"
          >
            {errorGeneral}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-4 pt-1">
          <button
            type="submit"
            disabled={enviando || procesandoFoto}
            className="inline-flex min-h-12 items-center justify-center rounded-boton bg-accion px-7 py-3 text-[15px] font-bold text-accion-texto transition hover:bg-accion-hover active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60"
          >
            {enviando ? 'Enviando reporte…' : 'Enviar reporte'}
          </button>

          <span className="text-sm text-gris-2">Tu reporte se revisa antes de publicarse.</span>
        </div>
      </form>

      <MapaSelectorZona
        zonas={zonas}
        zonaId={zonaId}
        cargando={cargandoZonas}
        errorZonas={errorZonas}
        errorCampo={erroresCampo.zona_id}
        onSeleccionar={(id) => {
          setZonaId(id);
          limpiarError('zona_id');
        }}
        onReintentar={() => setIntentoZonas((actual) => actual + 1)}
      />
    </section>
  );
}
