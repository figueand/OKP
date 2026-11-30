# OKP — Open Knowledge Pack

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24690527.svg)](https://doi.org/10.5281/zenodo.24690527)

**Open knowledge packs for offline AI on your phone.**
*Español: [README.md](README.md)*

OKP is an open specification for packaging knowledge on any topic into a single `.okp` file that a local
AI (Llama, Gemma, Qwen or anything that runs on llama.cpp) can search and **cite**, fully offline. The
community creates, reviews and shares packs. Everything is open source and non-profit.

> What Kiwix did for offline Wikipedia, but with topic packs that a local AI searches and cites.

**Status:** draft 0.1. We are looking for feedback, first packs and compatible apps.

**▶ Try it on your phone:** https://figueand.github.io/OKP/ — download once, then it works in airplane mode.
The reference web app lives in [`app/`](app/).

## How it works

1. You write **cards** ("fichas"): one idea per card, up to 200 words, always with a source.
2. The tool **validates** them and builds the `.okp` with keyword search (SQLite FTS5) and semantic search (embeddings).
3. A compatible app picks the pack, retrieves the relevant cards and passes them to the model with the question.
4. Every answer shows **which card and source it came from**. Packs on sensitive topics add safety notices that do not depend on the model.

## Available packs

| Pack | Cards | Sources | Level |
| --- | --- | --- | --- |
| [OKP guide](paquetes/okp-guia/) | 6 | This spec | Draft |
| [General training](paquetes/entrenamiento-general/) (sensitive, Spanish) | 22 | WHO 2020 guidelines and US Physical Activity Guidelines 2018 | Draft |
| [Safe water and emergencies](paquetes/agua-y-emergencias/) (sensitive, Spanish) | 19 | CDC and FEMA (US, public domain) | Draft |
| [Safe mountain hiking](paquetes/montana-y-senderismo/) (sensitive, Spanish) | 18 | National Park Service, National Weather Service and CDC (US, public domain) | Draft |

## Try it in 2 minutes

```bash
git clone https://github.com/figueand/okp && cd okp
pip install -e ".[dev]"

okp validar   paquetes/okp-guia
okp construir paquetes/okp-guia --salida dist --modelo okp-prueba-hash   # no downloads, testing only
okp verificar dist/org.okp.guia-0.1.0.okp
okp buscar    dist/org.okp.guia-0.1.0.okp "what can I publish?" --prompt
```

For a real pack with the spec's embedding model (`intfloat/multilingual-e5-small`):
`pip install -e ".[embeddings]"` and build without `--modelo`.

## Repository layout

- [`spec/`](spec/) — the specification ([Spanish, normative](spec/okp-0.1.md) · [English](spec/okp-0.1.en.md)) and JSON schemas
- [`herramientas/okp/`](herramientas/okp/) — reference Python tools: validate, build, verify, search
- [`paquetes/`](paquetes/) — example source packs
- [`app/`](app/) — reference web app: in-browser AI, fully offline (WebLLM + transformers.js + SQLite)
- [`.claude/skills/crear-paquete-okp/`](.claude/skills/crear-paquete-okp/) — Claude Code skill to create packs
- [`docs/`](docs/) — [roadmap](docs/hoja-de-ruta.md) and [proposals (RFCs)](docs/rfc/), e.g. [nearby phone network](docs/rfc/0001-red-de-telefonos.md): phones sharing packs and compute offline

## Research: which phones can run it?

An open, prospective study of which phones and browsers can run offline AI, and how that changes over time. Try
the [demo](https://figueand.github.io/OKP/), tap «Contar cómo anduvo en mi teléfono» (tell how it went) and paste
the text in an [issue](https://github.com/figueand/OKP/issues/new?template=resultado-telefono.md). No personal data
is collected. Protocol and data in [investigacion/](investigacion/protocol.en.md).

## Get involved

Comment on the spec, create a pack on a topic you know, review packs in your professional field, build a
compatible app, or translate. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Licenses

Code: [Apache 2.0](LICENSE) · Spec text: CC BY 4.0 · Example packs: CC BY-SA 4.0. See [LICENCIAS.md](LICENCIAS.md).

---

Created by [@figueand](https://github.com/figueand) · Mendoza, Argentina.
