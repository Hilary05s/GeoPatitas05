import { CONTENEDOR, TITULO_SECCION } from './estilos';

const PASOS = [
  {
    titulo: 'Reporta',
    texto: 'Cuéntanos qué viste: la foto es opcional y basta con una zona aproximada.',
  },
  {
    titulo: 'Aparece en el mapa',
    texto: 'Después de la moderación, tu reporte se muestra como una huella en una zona, sin domicilios exactos.',
  },
  {
    titulo: 'La comunidad actúa',
    texto: 'Rescatistas, veterinarias y adoptantes pueden dar seguimiento al caso.',
  },
];

/** "Cómo funciona en tres pasos". index.html 74-81. */
export function ComoFunciona() {
  return (
    <section aria-labelledby="titulo-como-funciona" className={`${CONTENEDOR} flex flex-col gap-6 py-12`}>
      <h2 id="titulo-como-funciona" className={`${TITULO_SECCION} text-center`}>
        Cómo funciona en tres pasos
      </h2>

      <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-5 p-0">
        {PASOS.map((paso, i) => (
          <li key={paso.titulo} className="flex flex-col gap-2.5 rounded-tarjeta bg-white p-7">
            <span
              aria-hidden="true"
              className="flex size-11 items-center justify-center rounded-full bg-menta font-bold text-tinta"
            >
              {i + 1}
            </span>
            <h3 className="m-0 font-titulo text-[22px] font-normal text-tinta">
              <span className="sr-only">Paso {i + 1}: </span>
              {paso.titulo}
            </h3>
            <p className="m-0 text-gris-2">{paso.texto}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
