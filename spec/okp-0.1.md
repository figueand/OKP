# Norma OKP 0.1 — Open Knowledge Pack

**Estado:** borrador para comentarios · **Fecha:** 2026-11-27 · **Licencia de este texto:** CC BY 4.0
**English version:** [okp-0.1.en.md](okp-0.1.en.md)

OKP define cómo empaquetar conocimiento temático en un archivo que una IA local consulta y cita en el
celular, sin internet. Cualquier persona puede crear un paquete, compartirlo y usarlo con cualquier app
compatible.

Las palabras **DEBE**, **NO DEBE**, **DEBERÍA** y **PUEDE** se usan con el sentido de los niveles de
requisito de la RFC 2119 (MUST, MUST NOT, SHOULD, MAY).

## 1. Principios

1. **Offline primero:** una vez descargado, un paquete funciona sin conexión.
2. **Cita siempre:** cada respuesta muestra de qué ficha y fuente salió.
3. **Calidad visible:** autoría, revisión y nivel de confianza están en el paquete.
4. **Neutral al modelo:** un paquete sirve con cualquier modelo de lenguaje que la app use.
5. **Privacidad:** la app no envía preguntas ni datos del usuario a ningún servidor.

## 2. La norma: el archivo `.okp`

Un paquete es un archivo zip con extensión `.okp` y este contenido:

| Archivo | Obligatorio | Contenido |
| --- | --- | --- |
| `manifest.json` | Sí | Metadatos; DEBE cumplir [manifest.schema.json](manifest.schema.json) |
| `paquete.sqlite` | Sí | Base SQLite con el esquema de la sección 3 |
| `README.md` | Sí | Descripción para personas |
| `prompt.md` | No | Prompt de sistema propio del tema |
| `seguridad.json` | Si `sensible` es `true` | Reglas de la sección 7; DEBE cumplir [seguridad.schema.json](seguridad.schema.json) |
| `firmas/` | No | Firmas de autores y revisores (sección 6) |

Las rutas dentro del zip NO DEBEN ser absolutas ni contener `..`.

### 2.1 Manifiesto

Campos principales (la lista completa y sus tipos están en el esquema JSON):

- `okp`: versión de la norma, `"0.1"`.
- `id`: identificador único en notación de dominio invertido, por ejemplo `org.okp.huerta-urbana`.
- `version`: versión semántica del paquete (`1.2.0`).
- `idioma`: `es` o `en`; `bilingue: true` si mezcla ambos.
- `sensible`: `true` para temas en los que un error puede causar daño.
- `autores`, `revisores`, `licencia_contenido` (identificador SPDX).
- `embeddings`: `modelo`, `dimension`, `normalizado`.
- `fichas`, `fichas_revisadas`, `subtemas`.
- `sha256`: hash del archivo `paquete.sqlite`.

## 3. Base SQLite (esquema 1)

```sql
CREATE TABLE meta (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);
CREATE TABLE fichas (
  id TEXT PRIMARY KEY, subtema TEXT NOT NULL, titulo TEXT NOT NULL, nivel TEXT NOT NULL,
  idioma TEXT NOT NULL, texto TEXT NOT NULL, fuente TEXT NOT NULL,
  palabras INTEGER NOT NULL, revisada INTEGER NOT NULL DEFAULT 0
);
CREATE VIRTUAL TABLE fichas_fts USING fts5(
  titulo, texto, content='fichas', content_rowid='rowid',
  tokenize='unicode61 remove_diacritics 2'
);
CREATE TABLE vectores (id TEXT PRIMARY KEY REFERENCES fichas(id), dim INTEGER NOT NULL, vec BLOB NOT NULL);
CREATE INDEX idx_fichas_subtema ON fichas(subtema);
```

- Cada ficha DEBE tener exactamente un vector.
- Los vectores DEBEN guardarse como float16 en orden little-endian, normalizados (norma 1).
- La tabla `meta` DEBE incluir las claves `norma`, `esquema` y `embeddings`.

## 4. Embeddings

Todos los paquetes publicables de la norma 0.1 DEBEN usar el mismo modelo:

- **Modelo:** [`intfloat/multilingual-e5-small`](https://huggingface.co/intfloat/multilingual-e5-small) (licencia MIT, 384 dimensiones, unos 100 idiomas).
- **Texto de cada ficha:** `"passage: " + titulo + ". " + texto`.
- **Texto de cada pregunta:** `"query: " + pregunta`.

Un modelo común permite que la app lo descargue una sola vez y busque en varios paquetes a la vez.
Cambiar de modelo requiere una nueva versión de la norma. El modelo `okp-prueba-hash` existe solo para
pruebas y NO DEBE usarse en paquetes publicados.

## 5. Fichas

La ficha es la unidad de conocimiento: **una sola idea, con su fuente**.

- DEBE tener como máximo **200 palabras**; DEBERÍA tener entre 120 y 180.
- DEBE incluir una línea `**Fuente:**` (o `**Source:**`) con página (`p. 12`) o URL.
- NO DEBE contener cifras que no figuren en la fuente.
- DEBERÍA evitar frases absolutas ("siempre", "nunca", "garantiza").
- `id`: minúsculas, números y guiones, terminado en tres dígitos (`fue-sentadilla-001`).
- `nivel`: `principiante`, `intermedio`, `avanzado` o `todos`.
- `revisada: si` solo después de la revisión de una persona con experiencia en el tema.

### 5.1 Paquete fuente

Para construir un `.okp`, la herramienta de referencia lee una carpeta así:

```
mi-paquete/
├─ paquete.yaml        metadatos (id, nombre, version, idioma, temas, sensible, autores, licencia_contenido)
├─ README.md
├─ prompt.md           opcional
├─ seguridad.json      si es sensible
└─ fichas/*.md         una o varias fichas por archivo
```

Formato de una ficha:

```
---
id: fue-sentadilla-001
subtema: tecnica
titulo: Sentadilla - profundidad segura
nivel: principiante
idioma: es
revisada: no
---
**Idea clave:** ...
**Cómo aplicarlo:** 1) ... 2) ...
**Cifras:** solo si constan en la fuente
**Errores y señales de alerta:** ...
**Fuente:** Autor, Título, año, p. 123
```

Los títulos NO DEBEN contener dos puntos seguidos de un espacio (rompe el encabezado YAML).

### 5.2 Licencia del contenido

- Los paquetes publicados en el repositorio comunitario DEBEN tener una licencia libre; se recomienda **CC BY-SA 4.0**.
- Las fichas DEBEN ser resúmenes propios con cita; NO DEBEN reproducir texto con derechos de autor.
- Un paquete hecho con material con derechos de autor PUEDE usarse en forma personal, pero no se publica.

## 6. Validación, confianza y firmas

| Nivel | Requisito |
| --- | --- |
| Borrador | Pasa el validador automático (`okp verificar --publicar`) |
| Comunidad | Lo marcan como útil varias personas distintas (cantidad a definir) |
| Revisado | Una persona con experiencia en el tema lo revisa completo, en público |
| Validado | Un profesional del área firma digitalmente la versión exacta |

- Una firma cubre el `sha256` de una versión. Si el paquete cambia, la firma deja de valer.
- La herramienta de firma se definirá en una propuesta aparte (RFC); hay candidatas como minisign o Sigstore.
- Las valoraciones son solo positivas ("me sirvió"). Los errores se reportan en privado al autor.

## 7. Seguridad

Un paquete con `sensible: true` DEBE incluir `seguridad.json`:

```json
{
  "aviso": "Respuesta generada por IA. Es orientativa y no reemplaza a un profesional.",
  "reglas": [
    {
      "nombre": "urgencia",
      "palabras": ["dolor de pecho", "desmayo", "falta de aire"],
      "mensaje": "Esto puede ser una urgencia. Detené la actividad y buscá atención médica.",
      "accion": "no_responder"
    }
  ]
}
```

Una app compatible DEBE:

- mostrar `aviso` en cada respuesta de un paquete sensible;
- comparar la pregunta (sin mayúsculas ni tildes) con las `palabras` de cada regla y, si coincide, mostrar
  `mensaje` **antes** de cualquier texto del modelo; con `no_responder`, no DEBE llamar al modelo;
- mostrar una advertencia visible en los paquetes sensibles de nivel Borrador.

El repositorio comunitario no acepta paquetes cuyo fin sea causar daño (armas, drogas, autolesiones,
vigilancia de personas).

## 8. Búsqueda

La búsqueda de referencia está en [`herramientas/okp/busqueda.py`](../herramientas/okp/busqueda.py):

1. Búsqueda por palabras en `fichas_fts`, ordenada por BM25: 20 candidatos. Se usan las palabras de 3 letras o
   más, unidas con `OR`; las de 7 letras o más se buscan por sus 6 primeras letras (`"embara"*`), para que
   "embarazada" encuentre "embarazo".
2. Búsqueda por similitud (producto punto) entre el vector de la pregunta y los de las fichas: 20 candidatos.
3. Fusión por rango recíproco (RRF) con k = 60.
4. Si la mejor similitud no supera el umbral, la app DEBE responder que no tiene información, sin llamar al modelo.
   Con `multilingual-e5-small` el umbral DEBERÍA ser **0,82** (calibrado con preguntas dentro y fuera del tema:
   las del tema dan 0,82 a 0,90 y las ajenas 0,74 a 0,82). Una app PUEDE ajustarlo si documenta el valor.
   Un paquete PUEDE traer su propio umbral en `embeddings.umbral` del manifiesto (en el paquete fuente,
   `umbral:` en `paquete.yaml`), calibrado con su `preguntas.jsonl` (`okp evaluar --calibrar`); si lo trae, la
   app DEBE usarlo.
5. La app DEBERÍA pasar al modelo 2 o 3 fichas.

Plantilla del pedido al modelo:

```
[Perfil del usuario]
{perfil o "sin perfil cargado"}

[Fichas]
[{id} | {fuente}]
{texto}

[Pregunta]
{pregunta}
```

## 9. Apps compatibles

Una app es compatible con OKP 0.1 si:

- abre paquetes que cumplen la norma y rechaza los que no (hash, versión o modelo distinto);
- busca como indica la sección 8;
- muestra en cada respuesta las fuentes usadas y el aviso de IA;
- aplica `seguridad.json` sin depender del modelo;
- funciona completa sin conexión.

## 10. Versiones de la norma

La norma usa versiones semánticas. Los cambios se proponen como RFC en [`docs/rfc/`](../docs/rfc/), con
discusión pública y un período de comentarios antes de aprobarse.
