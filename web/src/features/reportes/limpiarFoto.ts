const TIPOS_PERMITIDOS = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_BYTES = 5 * 1024 * 1024;
const LADO_MAXIMO_PX = 1600;
const CALIDAD_JPEG = 0.8;

export type ResultadoFoto =
  | { ok: true; archivo: File }
  | { ok: false; error: string };

/**
 * Valida formato/peso y redibuja la foto en un <canvas> para eliminar metadatos EXIF/GPS
 * y reducir su tamaño antes de enviarla (ver docs/REGLAS.md).
 */
export async function prepararFoto(archivoOriginal: File): Promise<ResultadoFoto> {
  if (!TIPOS_PERMITIDOS.has(archivoOriginal.type)) {
    return {
      ok: false,
      error: 'Formato no compatible. Usa una imagen JPG, PNG o WebP.',
    };
  }

  if (archivoOriginal.size > MAX_BYTES) {
    return {
      ok: false,
      error: 'La imagen pesa más de 5 MB. Elige una foto más ligera.',
    };
  }

  try {
    const bitmap = await createImageBitmap(archivoOriginal);
    try {
      const escala = Math.min(1, LADO_MAXIMO_PX / Math.max(bitmap.width, bitmap.height));
      const ancho = Math.max(1, Math.round(bitmap.width * escala));
      const alto = Math.max(1, Math.round(bitmap.height * escala));

      const canvas = document.createElement('canvas');
      canvas.width = ancho;
      canvas.height = alto;

      const contexto = canvas.getContext('2d');
      if (!contexto) return { ok: true, archivo: archivoOriginal };

      contexto.drawImage(bitmap, 0, 0, ancho, alto);

      const blob = await new Promise<Blob | null>((resolver) => {
        canvas.toBlob(resolver, 'image/jpeg', CALIDAD_JPEG);
      });

      if (!blob || blob.size > MAX_BYTES) {
        return { ok: true, archivo: archivoOriginal };
      }

      const nombreBase = archivoOriginal.name.replace(/\.[^.]+$/, '') || 'foto-reporte';
      const limpio = new File([blob], `${nombreBase}.jpg`, { type: 'image/jpeg' });
      return { ok: true, archivo: limpio };
    } finally {
      bitmap.close();
    }
  } catch {
    // Si el navegador no soporta createImageBitmap para este archivo, la API igual limpia EXIF.
    return { ok: true, archivo: archivoOriginal };
  }
}
