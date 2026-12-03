-- =====================================================================
-- GeoPatitas · DATOS DE PRUEBA (ficticios)
--
-- ⚠️  SOLO PARA DESARROLLO LOCAL. NUNCA CARGAR EN PRODUCCIÓN.
--
-- - Requiere haber cargado antes geopatitas.sql, 002-folio-vista.sql y
--   003-similitud.sql (usa las zonas 1 a 5 y las columnas color_pelo,
--   sexo y senas).
-- - Solo contiene INSERT: no cambia la estructura de la base.
-- - Todos los ids empiezan en 9001 para distinguirlos de datos reales.
--   Por eso, en local, los siguientes reportes que crees tendrán ids > 9000.
-- - Usa INSERT IGNORE (y ON DUPLICATE KEY UPDATE en los reportes
--   9001-9009): se puede cargar dos veces sin duplicar filas.
-- - Correos con dominio .invalid y teléfonos 555-000-xxxx: no existen.
-- - El moderador de prueba está INACTIVO y su contraseña no es un hash
--   válido: no se puede iniciar sesión con él. Solo existe porque
--   `moderaciones` y `seguimiento` necesitan un moderador.
--
-- Cargar (XAMPP):  C:\xampp\mysql\bin\mysql.exe -u root geopatitas < sql/datos-prueba.sql
--   o en phpMyAdmin → base geopatitas → Importar.
-- =====================================================================

SET NAMES utf8mb4;

-- ---------------------------------------------------------------------
-- Moderador de prueba (inactivo, sin acceso)
-- ---------------------------------------------------------------------
INSERT IGNORE INTO moderadores (id, nombre, correo, password_hash, rol, activo) VALUES
  (9001, 'Moderador de prueba', 'moderador.prueba@geopatitas.invalid', '!SIN-ACCESO-datos-de-prueba', 'moderador', 0);

-- ---------------------------------------------------------------------
-- Reportes
--   9001-9006 aprobados (aparecen en el mapa)
--   9007-9008 pendientes (solo en moderación)
--   9009      eliminado por duplicado de 9002 (no aparece en ningún lado)
--
-- ON DUPLICATE KEY UPDATE: si 9001-9009 ya estaban cargados desde antes de
-- 003-similitud.sql, solo les completa color_pelo, sexo y senas.
-- ---------------------------------------------------------------------
INSERT INTO reportes
  (id, zona_id, nombre, raza_aprox, color_pelo, color, tamano, es_cachorro, sexo, senas, salud, descripcion,
   fecha_avistamiento, foto_url, foto_id, contacto, ip_hash,
   estado_moderacion, estado_caso, duplicado_de, creado_en)
VALUES
  (9001, 2, NULL, 'Mestizo', 'manchado', 'Café con blanco', 'mediano', 0, 'desconocido', 'collar,oreja_caida,herida_visible', 'herido',
   '[PRUEBA] Herida leve en una pata. Collar azul gastado, oreja izquierda caída.',
   CURDATE() - INTERVAL 1 DAY, NULL, NULL, '555-000-0001 (ficticio)', NULL,
   'aprobado', 'necesita_ayuda', NULL, NOW() - INTERVAL 2 HOUR),

  (9002, 2, NULL, NULL, 'negro', 'Negro', 'grande', 0, 'macho', 'collar', 'desnutrido',
   '[PRUEBA] Se ve desnutrido. Collar rojo, muy tranquilo.',
   CURDATE() - INTERVAL 2 DAY, NULL, NULL, NULL, NULL,
   'aprobado', 'necesita_ayuda', NULL, NOW() - INTERVAL 1 DAY),

  (9003, 1, 'Manchitas (prueba)', 'Mestizo', 'manchado', 'Blanco con manchas cafés', 'pequeno', 0, 'hembra', '', 'sano',
   '[PRUEBA] Asustadizo, cola corta.',
   CURDATE() - INTERVAL 2 DAY, NULL, NULL, NULL, NULL,
   'aprobado', 'en_seguimiento', NULL, NOW() - INTERVAL 30 HOUR),

  (9004, 1, NULL, NULL, 'dorado', 'Canela', 'pequeno', 1, 'desconocido', '', 'en_peligro',
   '[PRUEBA] Cachorro solo, posible abandono. Sin collar.',
   CURDATE(), NULL, NULL, '555-000-0004 (ficticio)', NULL,
   'aprobado', 'necesita_ayuda', NULL, NOW() - INTERVAL 5 HOUR),

  (9005, 3, NULL, 'Mestizo', 'dorado', 'Canela', 'mediano', 0, 'hembra', 'mancha_visible', 'sano',
   '[PRUEBA] Atendido por veterinaria aliada. Mancha blanca en el pecho.',
   CURDATE() - INTERVAL 20 DAY, NULL, NULL, NULL, NULL,
   'aprobado', 'atendido', NULL, NOW() - INTERVAL 20 DAY),

  (9006, 3, NULL, NULL, 'gris', 'Gris', 'grande', 0, 'macho', 'collar,cojea', 'enfermo',
   '[PRUEBA] Cojea un poco. Pelo largo, collar café.',
   CURDATE() - INTERVAL 3 DAY, NULL, NULL, NULL, NULL,
   'aprobado', 'en_seguimiento', NULL, NOW() - INTERVAL 3 DAY),

  (9007, 4, NULL, NULL, 'blanco', 'Blanco', 'mediano', 0, 'desconocido', '', 'sano',
   '[PRUEBA] Pendiente de moderación.',
   CURDATE(), NULL, NULL, 'prueba.pendiente@geopatitas.invalid', NULL,
   'pendiente', 'necesita_ayuda', NULL, NOW() - INTERVAL 20 MINUTE),

  (9008, 1, NULL, NULL, 'cafe', 'Café', 'pequeno', 1, 'desconocido', '', 'desnutrido',
   '[PRUEBA] Tres cachorros cafés. Pendiente de moderación.',
   CURDATE(), NULL, NULL, NULL, NULL,
   'pendiente', 'necesita_ayuda', NULL, NOW() - INTERVAL 1 HOUR),

  (9009, 2, NULL, NULL, 'negro', 'Negro', 'grande', 0, 'macho', 'collar', 'desnutrido',
   '[PRUEBA] Duplicado del reporte 9002.',
   CURDATE() - INTERVAL 1 DAY, NULL, NULL, NULL, NULL,
   'eliminado', 'necesita_ayuda', 9002, NOW() - INTERVAL 3 HOUR)
ON DUPLICATE KEY UPDATE
  color_pelo = VALUES(color_pelo),
  sexo       = VALUES(sexo),
  senas      = VALUES(senas);

-- ---------------------------------------------------------------------
-- Reportes parecidos, para probar GET /api/reportes/:id/similares
--
-- Esperado para el reporte base 9002 (negro, grande, macho, collar,
-- Zona norte, visto hace 2 días) con las reglas de src/lib/similitud.ts
-- (zona vecina = centros a menos de 1.0 km; el Centro es vecino de todas,
-- las zonas en diagonal quedan a ~1.06 km y las opuestas a ~1.5 km):
--   9010 → 5 pts, alto   (sexo + collar + misma zona + fecha)
--   9011 → 3 pts, medio  (collar + fecha; sexo "desconocido" no suma;
--                         Zona sur no es vecina de Zona norte)
--   9013 → 2 pts, bajo   (sexo + zona vecina [Centro]; visto hace 50 días)
--   9012 → no aparece    (hembra: sexo distinto, se descarta)
--   9018 → no aparece    (hembra: sexo distinto, se descarta; sin esa regla
--                         sumaría 4 pts por collar + misma zona + fecha)
--   9014 → no aparece    (tamaño distinto)
--   9015 → no aparece    (color distinto)
--   9016 → no aparece    (pendiente: no es público)
--   9009 → no aparece    (eliminado)
--
-- Esperado para el reporte base 9006 (gris, grande, macho, collar + cojea,
-- Zona sur):
--   9017 → 3 pts, medio  (cojea + fecha; Zona oriente está en diagonal:
--                         no es vecina de Zona sur)
-- ---------------------------------------------------------------------
INSERT IGNORE INTO reportes
  (id, zona_id, nombre, raza_aprox, color_pelo, color, tamano, es_cachorro, sexo, senas, salud, descripcion,
   fecha_avistamiento, foto_url, foto_id, contacto, ip_hash,
   estado_moderacion, estado_caso, duplicado_de, creado_en)
VALUES
  (9010, 2, NULL, NULL, 'negro', NULL, 'grande', 0, 'macho', 'collar', 'desnutrido',
   '[PRUEBA] Negro grande con collar rojo, cerca del mercado.',
   CURDATE() - INTERVAL 5 DAY, NULL, NULL, NULL, NULL,
   'aprobado', 'necesita_ayuda', NULL, NOW() - INTERVAL 5 DAY),

  (9011, 3, NULL, NULL, 'negro', 'Negro, pelo corto', 'grande', 0, 'desconocido', 'collar', 'sano',
   '[PRUEBA] Negro grande con collar. No se alcanzó a ver si es macho o hembra.',
   CURDATE() - INTERVAL 10 DAY, NULL, NULL, NULL, NULL,
   'aprobado', 'necesita_ayuda', NULL, NOW() - INTERVAL 10 DAY),

  (9012, 2, NULL, NULL, 'negro', NULL, 'grande', 0, 'hembra', '', 'sano',
   '[PRUEBA] Perra negra grande, sin collar.',
   CURDATE() - INTERVAL 60 DAY, NULL, NULL, NULL, NULL,
   'aprobado', 'necesita_ayuda', NULL, NOW() - INTERVAL 60 DAY),

  (9013, 1, NULL, NULL, 'negro', NULL, 'grande', 0, 'macho', '', 'desnutrido',
   '[PRUEBA] Negro grande, flaco, sin collar.',
   CURDATE() - INTERVAL 50 DAY, NULL, NULL, NULL, NULL,
   'aprobado', 'necesita_ayuda', NULL, NOW() - INTERVAL 50 DAY),

  (9014, 2, NULL, NULL, 'negro', NULL, 'mediano', 0, 'macho', 'collar', 'sano',
   '[PRUEBA] Negro MEDIANO con collar: no debe salir como similar de 9002.',
   CURDATE() - INTERVAL 1 DAY, NULL, NULL, NULL, NULL,
   'aprobado', 'necesita_ayuda', NULL, NOW() - INTERVAL 1 DAY),

  (9015, 2, NULL, NULL, 'cafe', NULL, 'grande', 0, 'macho', 'collar', 'sano',
   '[PRUEBA] CAFÉ grande con collar: no debe salir como similar de 9002.',
   CURDATE() - INTERVAL 1 DAY, NULL, NULL, NULL, NULL,
   'aprobado', 'necesita_ayuda', NULL, NOW() - INTERVAL 1 DAY),

  (9016, 2, NULL, NULL, 'negro', NULL, 'grande', 0, 'macho', 'collar', 'desnutrido',
   '[PRUEBA] Igual a 9002 pero PENDIENTE: no debe salir como similar.',
   CURDATE(), NULL, NULL, NULL, NULL,
   'pendiente', 'necesita_ayuda', NULL, NOW() - INTERVAL 30 MINUTE),

  (9017, 5, NULL, NULL, 'gris', 'Gris, pelo largo', 'grande', 0, 'desconocido', 'cojea', 'enfermo',
   '[PRUEBA] Gris grande que cojea, sin collar visible.',
   CURDATE() - INTERVAL 1 DAY, NULL, NULL, NULL, NULL,
   'aprobado', 'necesita_ayuda', NULL, NOW() - INTERVAL 1 DAY),

  (9018, 2, NULL, NULL, 'negro', NULL, 'grande', 0, 'hembra', 'collar', 'sano',
   '[PRUEBA] Perra negra grande con collar: hembra, no debe salir como similar de 9002 (macho).',
   CURDATE() - INTERVAL 3 DAY, NULL, NULL, NULL, NULL,
   'aprobado', 'necesita_ayuda', NULL, NOW() - INTERVAL 3 DAY);

-- ---------------------------------------------------------------------
-- Bitácora de moderación
-- ---------------------------------------------------------------------
INSERT IGNORE INTO moderaciones (id, reporte_id, adopcion_id, moderador_id, accion, motivo, nota, creado_en) VALUES
  (9001, 9001, NULL, 9001, 'aprobar',  NULL,        NULL, NOW() - INTERVAL 90 MINUTE),
  (9002, 9002, NULL, 9001, 'aprobar',  NULL,        NULL, NOW() - INTERVAL 23 HOUR),
  (9003, 9003, NULL, 9001, 'aprobar',  NULL,        NULL, NOW() - INTERVAL 29 HOUR),
  (9004, 9004, NULL, 9001, 'aprobar',  NULL,        NULL, NOW() - INTERVAL 4 HOUR),
  (9005, 9005, NULL, 9001, 'aprobar',  NULL,        NULL, NOW() - INTERVAL 20 DAY),
  (9006, 9006, NULL, 9001, 'aprobar',  NULL,        NULL, NOW() - INTERVAL 3 DAY),
  (9007, 9009, NULL, 9001, 'eliminar', 'duplicado', '[PRUEBA] Mismo perrito que el 9002', NOW() - INTERVAL 2 HOUR);

-- ---------------------------------------------------------------------
-- Seguimiento de casos (línea de tiempo de la ficha)
-- ---------------------------------------------------------------------
INSERT IGNORE INTO seguimiento (id, reporte_id, moderador_id, estado_anterior, estado_nuevo, nota, creado_en) VALUES
  (9001, 9003, 9001, 'necesita_ayuda', 'en_seguimiento', '[PRUEBA] Una rescatista lo está alimentando.', NOW() - INTERVAL 20 HOUR),
  (9002, 9005, 9001, 'necesita_ayuda', 'en_seguimiento', '[PRUEBA] Llevado a valoración.',              NOW() - INTERVAL 18 DAY),
  (9003, 9005, 9001, 'en_seguimiento', 'atendido',       '[PRUEBA] Vacunado y desparasitado.',          NOW() - INTERVAL 15 DAY),
  (9004, 9006, 9001, 'necesita_ayuda', 'en_seguimiento', NULL,                                           NOW() - INTERVAL 2 DAY);

-- ---------------------------------------------------------------------
-- Adopciones
--   9001-9003 aprobadas y visibles · 9004 pendiente · 9005 ya adoptada (no visible)
-- ---------------------------------------------------------------------
INSERT IGNORE INTO adopciones
  (id, reporte_id, nombre, sexo, edad, tamano, descripcion, foto_url, foto_id,
   responsable, contacto_responsable, estado, estado_moderacion, creado_en)
VALUES
  (9001, NULL, 'Canela (prueba)', 'hembra', 'adulto',   'mediano', '[PRUEBA] Cariñosa, sociable con niños.',
   NULL, NULL, 'Rescatista ficticia', 'rescate.prueba@geopatitas.invalid', 'disponible', 'aprobado', NOW() - INTERVAL 6 DAY),
  (9002, NULL, 'Bruno (prueba)',  'macho',  'adulto',   'grande',  '[PRUEBA] Tranquilo, ideal para patio amplio.',
   NULL, NULL, 'Rescatista ficticia', 'rescate.prueba@geopatitas.invalid', 'en_proceso', 'aprobado', NOW() - INTERVAL 5 DAY),
  (9003, 9005, 'Luna (prueba)',   'hembra', 'cachorro', 'pequeno', '[PRUEBA] Juguetona, ya vacunada.',
   NULL, NULL, 'Organización ficticia', '555-000-0010 (ficticio)', 'disponible', 'aprobado', NOW() - INTERVAL 2 DAY),
  (9004, NULL, 'Max (prueba)',    'macho',  'adulto',   'mediano', '[PRUEBA] Pendiente de moderación.',
   NULL, NULL, 'Rescatista ficticia', 'rescate.prueba@geopatitas.invalid', 'disponible', 'pendiente', NOW() - INTERVAL 1 HOUR),
  (9005, NULL, 'Toby (prueba)',   'macho',  'mayor',    'pequeno', '[PRUEBA] Ya fue adoptado: no debe aparecer.',
   NULL, NULL, 'Rescatista ficticia', 'rescate.prueba@geopatitas.invalid', 'adoptado', 'aprobado', NOW() - INTERVAL 30 DAY);

-- ---------------------------------------------------------------------
-- Aliados
--   9001-9002 activos y vigentes · 9003 patrocinio vencido · 9004 inactivo
-- ---------------------------------------------------------------------
INSERT IGNORE INTO aliados
  (id, nombre, tipo, direccion, telefono, logo_url, promocion, patrocinio_inicio, patrocinio_fin, activo)
VALUES
  (9001, 'Veterinaria de Prueba', 'veterinaria', 'Calle Ficticia 123, Centro', '555-000-0020', NULL,
   '[PRUEBA] 20 % de descuento en consulta para perritos rescatados', CURDATE() - INTERVAL 30 DAY, CURDATE() + INTERVAL 335 DAY, 1),
  (9002, 'Negocio de Prueba', 'negocio', 'Av. Imaginaria 45, Zona norte', NULL, NULL,
   '[PRUEBA] Un costal de croquetas al mes para rescates', NULL, NULL, 1),
  (9003, 'Veterinaria Vencida (prueba)', 'veterinaria', NULL, NULL, NULL,
   '[PRUEBA] Patrocinio vencido: no debe aparecer', CURDATE() - INTERVAL 400 DAY, CURDATE() - INTERVAL 35 DAY, 1),
  (9004, 'Negocio Inactivo (prueba)', 'negocio', NULL, NULL, NULL,
   '[PRUEBA] Inactivo: no debe aparecer', NULL, NULL, 0);
