# Pedido al responsable de la API: POST /api/avisos

La ficha (`/reporte/:id`) ya llama a este endpoint desde los botones "Quiero ayudar" e "Informar que ya fue atendido".
Está listado como ⏳ en `web/docs/API.md`. Mientras no exista, la ficha muestra "Esta función todavía no está disponible".

**Recibe (JSON):**
| Campo | Tipo | Obligatorio | Notas |
|---|---|---|---|
| `tipo` | `'ayuda'` \| `'atendido'` (y `'aliado'` para /aliados) | ✔ | |
| `reporte_id` | número | ✔ para ayuda/atendido | Debe ser un reporte aprobado |
| `contacto` | texto ≤ 150 | ✔ | Privado: solo lo ve el equipo |
| `mensaje` | texto ≤ 500 | | |

**Devuelve:** `201` con `{ "id": 1 }`. Errores: `400` campos inválidos, `404` reporte inexistente, `429` límite por IP.
Guardar en la tabla `avisos` (ya existe) con `ip_hash` y `revisado = 0`. Sin campos extra.
