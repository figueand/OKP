# OKP 0.1 Specification — Open Knowledge Pack

**Status:** draft for comments · **Date:** 2026-11-27 · **License of this text:** CC BY 4.0
**Versión en español (normative):** [okp-0.1.md](okp-0.1.md)

OKP defines how to package topic-based knowledge into a single file that a local AI can search and cite
on a phone, fully offline. Anyone can create a pack, share it, and use it with any compatible app.

The key words **MUST**, **MUST NOT**, **SHOULD** and **MAY** follow RFC 2119. The Spanish text is the
normative version; this translation is kept in sync.

## 1. Principles

1. **Offline first:** once downloaded, a pack works without a connection.
2. **Always cite:** every answer shows which card and source it came from.
3. **Visible quality:** authorship, review and trust level travel inside the pack.
4. **Model-neutral:** a pack works with whatever language model the app uses.
5. **Privacy:** apps never send questions or user data to any server.

## 2. The `.okp` file

A pack is a zip archive with the `.okp` extension:

| File | Required | Content |
| --- | --- | --- |
| `manifest.json` | Yes | Metadata; MUST validate against [manifest.schema.json](manifest.schema.json) |
| `paquete.sqlite` | Yes | SQLite database, schema in section 3 |
| `README.md` | Yes | Human-readable description |
| `prompt.md` | No | Topic-specific system prompt |
| `seguridad.json` | If `sensible` is `true` | Safety rules (section 7); MUST validate against [seguridad.schema.json](seguridad.schema.json) |
| `firmas/` | No | Author and reviewer signatures (section 6) |

Paths inside the zip MUST NOT be absolute or contain `..`. Field and file names are in Spanish on purpose
and are identical in every language.

## 3. SQLite database (schema 1)

Tables `meta`, `fichas` (cards), `fichas_fts` (FTS5 index, `unicode61 remove_diacritics 2`) and `vectores`
(one float16, little-endian, unit-norm vector per card). See the SQL in the Spanish spec.

## 4. Embeddings

All publishable 0.1 packs MUST use [`intfloat/multilingual-e5-small`](https://huggingface.co/intfloat/multilingual-e5-small)
(MIT, 384 dimensions, ~100 languages). Card text: `"passage: " + title + ". " + text`. Query text:
`"query: " + question`. Changing the model requires a new spec version. The `okp-prueba-hash` model is for
tests only.

## 5. Cards ("fichas")

- One idea per card, **at most 200 words** (120–180 recommended).
- A `**Source:**` (or `**Fuente:**`) line with a page (`p. 12`) or URL is required.
- No figures that are not in the source; avoid absolute claims ("always", "never", "guarantees").
- Published packs MUST use a free license (CC BY-SA 4.0 recommended) and MUST be original summaries, never
  copyrighted text.

## 6. Trust levels and signatures

Draft (passes the validator) → Community (several people found it useful) → Reviewed (public review by
someone experienced) → Validated (signed by a professional). A signature covers one exact `sha256`; any
change invalidates it. Ratings are positive-only; errors are reported privately to the author.

## 7. Safety

Packs with `sensible: true` MUST ship `seguridad.json` with a fixed disclaimer and keyword rules. Apps MUST
show the disclaimer, match keywords before calling the model, prepend the rule's message, and skip the model
entirely for `no_responder` rules. The community repository rejects packs intended to cause harm.

## 8. Retrieval

Reference implementation: [`herramientas/okp/busqueda.py`](../herramientas/okp/busqueda.py). BM25 over FTS5
(20 candidates) + dot-product similarity (20 candidates), merged with Reciprocal Rank Fusion (k = 60). If
the best similarity is below the threshold, the app MUST say it has no information, without calling the
model. Apps SHOULD pass 2–3 cards to the model.

## 9. Compatible apps

Open valid packs and reject invalid ones; retrieve as in section 8; show sources and the AI disclaimer on
every answer; apply `seguridad.json` independently of the model; work fully offline.

## 10. Versioning

Semantic versioning. Changes are proposed as RFCs in [`docs/rfc/`](../docs/rfc/) with public discussion.
