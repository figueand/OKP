# Hoja de ruta

| Etapa | Entregables | Estado |
| --- | --- | --- |
| 0.1 — Norma y herramientas | Norma ES/EN, esquemas JSON, validador, constructor, verificador, búsqueda de referencia, skill de Claude Code, paquete de ejemplo | Hecho (borrador) |
| 0.2 — Primeros paquetes | Entrenamiento general (ES, piloto de 22 fichas hecho), Primeros auxilios básicos (ES/EN, desde guías públicas), Huerta urbana (ES) | En curso |
| 0.3 — App lectora | App web de referencia instalable y sin internet ([`app/`](../app/), hecha); después app Android (fork de PocketPal u OfflineOS, ambas MIT) | En curso |
| 0.3b — Red de teléfonos | Compartir paquetes y cálculo entre teléfonos cercanos sin internet ([RFC 0001](rfc/0001-red-de-telefonos.md)); primero medir con 2 teléfonos | Propuesta |
| 0.4 — Repositorio comunitario | Catálogo de paquetes, valoraciones positivas, firmas de revisores | Pendiente |
| 1.0 — Norma estable | Pruebas de conformidad completas y al menos dos apps compatibles | Pendiente |

## Mediciones pendientes

- Tiempo hasta la primera palabra con 2 y 3 fichas en celulares de 4, 6 y 8 GB de RAM.
- Calidad de `multilingual-e5-small` en español frente a otras opciones (por ejemplo, EmbeddingGemma).
- Disponibilidad de FTS5 en el SQLite que trae Android.

Dato medido hasta ahora: Gemma 3 1B (4 bits) genera 9,88 tokens/s en un Moto G77 (8 GB de RAM), con PocketPal.
