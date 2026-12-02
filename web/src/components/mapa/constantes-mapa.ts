/**
 * Constantes del mapa (Leaflet + OpenStreetMap) compartidas por todas las secciones.
 *
 * Por ahora solo hay una ciudad. Para agregar otra: crea su objeto `Ciudad`
 * y cambia CIUDAD_ACTUAL (o pásala a <MapaBase ciudad={...} />).
 *
 * 🔒 El mapa NUNCA muestra ubicaciones exactas: todo se dibuja en el centro
 * de la zona (ver docs/MAPA.md).
 */
import type { LatLngBoundsExpression, LatLngTuple } from 'leaflet';

export interface Ciudad {
  nombre: string;
  /** Centro inicial del mapa. */
  centro: LatLngTuple;
  /** El mapa no deja salir de este rectángulo (maxBounds). */
  limites: LatLngBoundsExpression;
  zoomInicial: number;
  zoomMin: number;
  zoomMax: number;
}

export const SANTIAGO_IXCUINTLA: Ciudad = {
  nombre: 'Santiago Ixcuintla',
  centro: [21.811, -105.209],
  limites: [
    [21.74, -105.29],
    [21.88, -105.13],
  ],
  zoomInicial: 14,
  zoomMin: 13,
  zoomMax: 16,
};

/** Ciudad que usa la app hoy. */
export const CIUDAD_ACTUAL = SANTIAGO_IXCUINTLA;

// Atajos de la ciudad actual (mismos valores que usaba MapaSelectorZona).
export const CENTRO_CIUDAD = CIUDAD_ACTUAL.centro;
export const LIMITES_CIUDAD = CIUDAD_ACTUAL.limites;
export const ZOOM_INICIAL = CIUDAD_ACTUAL.zoomInicial;
export const ZOOM_MIN = CIUDAD_ACTUAL.zoomMin;
export const ZOOM_MAX = CIUDAD_ACTUAL.zoomMax;

/** Mosaicos de OpenStreetMap. */
export const URL_MOSAICOS = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

/** 🔒 Obligatoria por la licencia de OpenStreetMap: no la quites. */
export const ATRIBUCION_OSM =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

/** Radio del círculo que marca la zona aproximada, en metros. */
export const RADIO_ZONA_M = 320;
