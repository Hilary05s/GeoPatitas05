import type { Id } from '@/types';

/**
 * Acomoda las huellas de una misma zona para que no se encimen.
 *
 * 🔒 Privacidad: el marcador de cada reporte SIEMPRE está en el centro de su
 * zona. Aquí solo se calcula un corrimiento VISUAL en píxeles del dibujo
 * (ver `desplazamiento` en components/mapa/iconoHuella.ts), a partir del
 * orden de los ids. No usa ni inventa ningún dato de ubicación.
 *
 * Distribución: el primero al centro y los demás en anillos alrededor
 * (6 en el primer anillo, 12 en el segundo, 18 en el tercero…).
 */
export function desplazamientosPorZona(
  reportes: readonly { id: Id; zona_id: Id }[],
  separacion: number,
  /** Este id va al centro de su zona (p. ej. el perrito seleccionado). */
  primero?: Id,
): Map<Id, readonly [number, number]> {
  const porZona = new Map<Id, Id[]>();
  for (const { id, zona_id } of reportes) {
    const lista = porZona.get(zona_id) ?? [];
    lista.push(id);
    porZona.set(zona_id, lista);
  }

  const resultado = new Map<Id, readonly [number, number]>();
  for (const ids of porZona.values()) {
    ids.sort((a, b) => (a === primero ? -1 : b === primero ? 1 : a - b));
    ids.forEach((id, indice) => resultado.set(id, posicionEnAnillos(indice, separacion)));
  }
  return resultado;
}

function posicionEnAnillos(indice: number, separacion: number): readonly [number, number] {
  if (indice === 0) return [0, 0];

  // Anillo k tiene 6k lugares; buscar en qué anillo y lugar cae el índice
  let anillo = 1;
  let restantes = indice - 1;
  while (restantes >= 6 * anillo) {
    restantes -= 6 * anillo;
    anillo += 1;
  }
  const lugares = 6 * anillo;
  // Desfase de medio lugar en anillos pares para que no queden alineados
  const angulo = (2 * Math.PI * (restantes + (anillo % 2 === 0 ? 0.5 : 0))) / lugares - Math.PI / 2;
  const radio = anillo * separacion;
  return [radio * Math.cos(angulo), radio * Math.sin(angulo)];
}
