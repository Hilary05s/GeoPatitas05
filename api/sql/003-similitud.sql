-- =====================================================================
-- GeoPatitas · Cambio 003: características para "posibles avistamientos
-- del mismo perrito"
--
-- Orden de ejecución:
--   1) geopatitas.sql  2) 002-folio-vista.sql  3) 003-similitud.sql
--   (y solo en local, después: datos-prueba.sql)
--
-- ⚠️ Ejecutar UNA sola vez: los ADD COLUMN fallan si las columnas ya existen.
--
-- Qué cambia en `reportes`:
--   - color_pelo  ENUM nuevo, para comparar. La API lo exige en reportes
--                 nuevos; en la base es NULL para no inventar el color de
--                 los reportes que ya existían (esos no entran en la
--                 comparación hasta que se les asigne uno).
--   - color       Pasa a OPCIONAL: queda como detalle libre
--                 ("café con patas blancas"). No se borra ningún dato.
--   - sexo        ENUM nuevo, mismos valores que adopciones.sexo.
--   - senas       SET de señas particulares (0 o varias).
--   - tamano      NO cambia: se reusa ENUM('pequeno','mediano','grande').
--
-- Qué cambia en `v_reportes_publicos`: agrega color_pelo, sexo y senas.
-- Sigue sin exponer contacto, ip_hash, foto_id ni reportes sin aprobar.
-- =====================================================================

USE `geopatitas`;

ALTER TABLE `reportes`
  MODIFY COLUMN `color` varchar(60) DEFAULT NULL,
  ADD COLUMN `color_pelo` enum('negro','blanco','cafe','gris','dorado','manchado','otro')
    DEFAULT NULL AFTER `raza_aprox`,
  ADD COLUMN `sexo` enum('hembra','macho','desconocido')
    NOT NULL DEFAULT 'desconocido' AFTER `es_cachorro`,
  ADD COLUMN `senas` set('collar','cojea','mancha_visible','oreja_caida','sin_cola','herida_visible','ropa','otra')
    NOT NULL DEFAULT '' AFTER `sexo`,
  -- Para buscar similares: primero se filtra por aprobado + color + tamaño.
  ADD KEY `idx_reportes_similitud` (`estado_moderacion`, `color_pelo`, `tamano`);

-- Misma vista que 002-folio-vista.sql + las tres columnas nuevas.
CREATE OR REPLACE
  ALGORITHM = UNDEFINED
  SQL SECURITY DEFINER
VIEW `v_reportes_publicos` AS
SELECT
  `r`.`id`                                                   AS `id`,
  LPAD(`r`.`id`, GREATEST(4, CHAR_LENGTH(`r`.`id`)), '0')    AS `folio`,
  `r`.`nombre`                                               AS `nombre`,
  `r`.`raza_aprox`                                           AS `raza_aprox`,
  `r`.`color_pelo`                                           AS `color_pelo`,
  `r`.`color`                                                AS `color`,
  `r`.`tamano`                                               AS `tamano`,
  `r`.`es_cachorro`                                          AS `es_cachorro`,
  `r`.`sexo`                                                 AS `sexo`,
  `r`.`senas`                                                AS `senas`,
  `r`.`salud`                                                AS `salud`,
  `r`.`descripcion`                                          AS `descripcion`,
  `r`.`fecha_avistamiento`                                   AS `fecha_avistamiento`,
  `r`.`foto_url`                                             AS `foto_url`,
  `r`.`estado_caso`                                          AS `estado_caso`,
  `r`.`creado_en`                                            AS `creado_en`,
  `z`.`id`                                                   AS `zona_id`,
  `z`.`nombre`                                               AS `zona`,
  `z`.`lat_centro`                                           AS `lat_centro`,
  `z`.`lng_centro`                                           AS `lng_centro`
FROM `reportes` `r`
JOIN `zonas` `z` ON `z`.`id` = `r`.`zona_id`
WHERE `r`.`estado_moderacion` = 'aprobado';
