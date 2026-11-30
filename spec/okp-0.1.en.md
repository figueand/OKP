# OKP 0.1 Specification — Open Knowledge Pack

**Status:** draft for comments · **Date:** 2026-11-27 · **License of this text:** CC BY 4.0
**Versión en español (normative):** [okp-0.1.md](okp-0.1.md)

OKP defines how to package topic-based knowledge into a single file that a local AI can search and cite
on a phone, fully offline. Anyone can create a pack, share it, and use it with any compatible app.

The key words **MUST**, **MUST NOT**, **SHOULD** and **MAY** follow RFC 2119. The Spanish text is the
normative version; this full translation is kept in sync. Field and file names are in Spanish on purpose
and are identical in every language.

## 1. Principles

1. **Offline first:** once downloaded, a pack works without a connection.
2. **Always cite:** every answer shows which card and source it came from.
3. **Visible quality:** authorship, review and trust level travel inside the pack.
4. **Model-neutral:** a pack works with whatever language model the app uses.
5. **Privacy:** apps never send questions or user data to any server.

## 2. The `.okp` file

A pack is a zip archive with the `.okp` extension and this content:

| File | Required | Content |
| --- | --- | --- |
| `manifest.json` | Yes | Metadata; MUST validate against [manifest.schema.json](manifest.schema.json) |
| `paquete.sqlite` | Yes | SQLite database with the schema in section 3 |
| `README.md` | Yes | Human-readable description |
| `prompt.md` | No | Topic-specific system prompt |
| `seguridad.json` | If `sensible` is `true` | Safety rules (section 7); MUST validate against [seguridad.schema.json](seguridad.schema.json) |
| `firmas/` | No | Author and reviewer signatures (section 6) |

Paths inside the zip MUST NOT be absolute or contain `..`.

### 2.1 Manifest

Main fields (the full list and types are in the JSON schema):

- `okp`: spec version, `"0.1"`.
- `id`: unique identifier in reverse-domain notation, e.g. `org.okp.huerta-urbana`.
- `version`: semantic version of the pack (`1.2.0`).
- `idioma`: `es` or `en`; `bilingue: true` if it mixes both.
- `sensible`: `true` for topics where a mistake can cause harm.
- `autores`, `revisores`, `licencia_contenido` (SPDX identifier).
- `embeddings`: `modelo`, `dimension`, `normalizado`.
- `fichas`, `fichas_revisadas`, `subtemas`.
- `sha256`: hash of `paquete.sqlite`.

## 3. SQLite database (schema 1)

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

- Each card MUST have exactly one vector.
- Vectors MUST be stored as little-endian float16, unit-normalized.
- The `meta` table MUST include the keys `norma`, `esquema` and `embeddings`.

## 4. Embeddings

All publishable 0.1 packs MUST use the same model:

- **Model:** [`intfloat/multilingual-e5-small`](https://huggingface.co/intfloat/multilingual-e5-small) (MIT license, 384 dimensions, ~100 languages).
- **Card text:** `"passage: " + titulo + ". " + texto`.
- **Question text:** `"query: " + question`.

A shared model lets an app download it once and search several packs at the same time. Changing the model
requires a new spec version. The `okp-prueba-hash` model exists for tests only and MUST NOT be used in
published packs.

## 5. Cards ("fichas")

A card is the unit of knowledge: **one idea, with its source**.

- It MUST have at most **200 words**; it SHOULD have between 120 and 180.
- It MUST include a `**Fuente:**` (or `**Source:**`) line with a page (`p. 12`) or URL.
- It MUST NOT contain figures that are not in the source.
- It SHOULD avoid absolute claims ("always", "never", "guarantees").
- `id`: lowercase letters, digits and hyphens, ending in three digits (`fue-sentadilla-001`).
- `nivel`: `principiante`, `intermedio`, `avanzado` or `todos`.
- `revisada: si` only after review by a person with experience in the topic.

### 5.1 Source pack

To build a `.okp`, the reference tool reads a folder like this:

```
my-pack/
├─ paquete.yaml        metadata (id, nombre, version, idioma, temas, sensible, autores, licencia_contenido)
├─ README.md
├─ prompt.md           optional
├─ seguridad.json      if sensitive
└─ fichas/*.md         one or more cards per file
```

Card format:

```
---
id: fue-sentadilla-001
subtema: tecnica
titulo: Squat - safe depth
nivel: principiante
idioma: en
revisada: no
---
**Key idea:** ...
**How to apply it:** 1) ... 2) ...
**Figures:** only if they appear in the source
**Mistakes and warning signs:** ...
**Source:** Author, Title, year, p. 123
```

Titles MUST NOT contain a colon followed by a space (it breaks the YAML header).

### 5.2 Content license

- Packs published in the community repository MUST use a free license; **CC BY-SA 4.0** is recommended.
- Cards MUST be original summaries with a citation; they MUST NOT reproduce copyrighted text.
- A pack made from copyrighted material MAY be used privately, but it is not published.

## 6. Validation, trust and signatures

| Level | Requirement |
| --- | --- |
| Draft | Passes the automatic validator (`okp verificar --publicar`) |
| Community | Several different people mark it as useful (number to be defined) |
| Reviewed | A person with experience in the topic reviews it completely, in public |
| Validated | A professional in the field digitally signs that exact version |

- A signature covers the `sha256` of one version. If the pack changes, the signature no longer applies.
- The signing tool will be defined in a separate proposal (RFC); candidates include minisign and Sigstore.
- Ratings are positive-only ("this helped me"). Errors are reported privately to the author.

## 7. Safety

A pack with `sensible: true` MUST include `seguridad.json`:

```json
{
  "aviso": "AI-generated answer. It is for guidance only and does not replace a professional.",
  "reglas": [
    {
      "nombre": "urgencia",
      "palabras": ["chest pain", "fainting", "shortness of breath"],
      "mensaje": "This may be an emergency. Stop the activity and seek medical care.",
      "accion": "no_responder"
    }
  ]
}
```

A compatible app MUST:

- show `aviso` on every answer from a sensitive pack;
- compare the question (lowercase, without accents) with each rule's `palabras` and, on a match, show
  `mensaje` **before** any text from the model; with `no_responder`, it MUST NOT call the model;
- show a visible warning on sensitive packs at the Draft level.

The community repository does not accept packs intended to cause harm (weapons, drugs, self-harm,
surveillance of people).

## 8. Retrieval

The reference retrieval is in [`herramientas/okp/busqueda.py`](../herramientas/okp/busqueda.py):

1. Keyword search on `fichas_fts`, ranked by BM25: 20 candidates. Words of 3 or more letters are joined with
   `OR`; words of 7 or more letters are searched by their first 6 letters (`"embara"*`), so that
   "embarazada" matches "embarazo".
2. Similarity search (dot product) between the question vector and the card vectors: 20 candidates.
3. Reciprocal Rank Fusion (RRF) with k = 60.
4. If the best similarity does not reach the threshold, the app MUST say it has no information, without
   calling the model. With `multilingual-e5-small` the threshold SHOULD be **0.82** (calibrated with on-topic
   and off-topic questions: on-topic 0.82–0.90, off-topic 0.74–0.82). An app MAY adjust it if it documents
   the value. A pack MAY carry its own threshold in the manifest's `embeddings.umbral` (`umbral:` in the
   source `paquete.yaml`), calibrated with its `preguntas.jsonl` (`okp evaluar --calibrar`); if present, apps
   MUST use it.
5. The app SHOULD pass 2 or 3 cards to the model.

Prompt template:

```
[Perfil del usuario]
{profile or "sin perfil cargado"}

[Fichas]
[{id} | {fuente}]
{texto}

[Pregunta]
{question}
```

## 9. Compatible apps

An app is compatible with OKP 0.1 if it:

- opens packs that meet the spec and rejects those that do not (hash, version or different model);
- retrieves as described in section 8;
- shows the sources used and the AI disclaimer on every answer;
- applies `seguridad.json` independently of the model;
- works fully offline.

## 10. Spec versions

The spec uses semantic versioning. Changes are proposed as RFCs in [`docs/rfc/`](../docs/rfc/), with public
discussion and a comment period before approval.
