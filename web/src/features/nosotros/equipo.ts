/**
 * Integrantes del equipo.
 * 🔒 Solo se publican fotos de quien dio su permiso. Las fotos están en public/equipo/
 * (ya recortadas y sin metadatos EXIF/GPS).
 */
export interface Integrante {
  nombre: string;
  rol: string;
  /** Ruta de la foto dentro de public/, p. ej. '/equipo/ana.jpg'. Sin foto se muestra la huella. */
  fotoUrl?: string;
}

export const EQUIPO: Integrante[] = [
  { nombre: 'Britney Stephany Ramírez Aguilar', rol: 'Diseño UI/UX', fotoUrl: '/equipo/britney.jpg' },
  { nombre: 'Hilary Sinaí Galindo Jiménez', rol: 'Desarrollo frontend', fotoUrl: '/equipo/hilary.jpg' },
  { nombre: 'Brandon Rafael Lomelí Jacobo', rol: 'Base de datos y API', fotoUrl: '/equipo/brandon.jpg' },
];
