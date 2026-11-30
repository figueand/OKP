# OKP — Open Knowledge Pack

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24690527.svg)](https://doi.org/10.5281/zenodo.24690527)

**Paquetes de conocimiento abiertos para IA offline en tu celular.**
*English: [README.en.md](README.en.md)*

OKP es una norma abierta para empaquetar conocimiento sobre cualquier tema en un archivo `.okp` que una IA
local (Llama, Gemma, Qwen u otra que corra en llama.cpp) consulta y **cita**, sin internet. La comunidad
crea, revisa y comparte paquetes; todo es código abierto y sin fines de lucro.

> Lo que Kiwix hizo con Wikipedia offline, pero con paquetes temáticos que una IA local consulta y cita.

**Estado:** borrador 0.1. Buscamos comentarios, primeros paquetes y apps compatibles.

**▶ Probalo en tu celular:** https://figueand.github.io/OKP/ — se descarga una vez y después funciona en modo avión.
La app web de referencia está en [`app/`](app/).

## Cómo funciona

```
fichas.md ──► okp construir ──► paquete.okp ──► app en el celular (offline)
 (personas)    (valida, indexa,   (zip: SQLite +    pregunta → busca 2-3 fichas
               calcula vectores)   manifiesto)      → modelo local → respuesta con fuentes
```

1. Escribís **fichas**: una idea por ficha, máximo 200 palabras, siempre con fuente.
2. La herramienta las **valida** y arma el `.okp` con búsqueda por palabras (FTS5) y por significado (embeddings).
3. Una app compatible elige el paquete, busca las fichas relevantes y se las da al modelo junto con la pregunta.
4. La respuesta muestra **de qué ficha y fuente salió**, y los paquetes de temas sensibles agregan avisos de seguridad que no dependen del modelo.

## Qué hay en este repositorio

| Carpeta | Contenido |
| --- | --- |
| [`spec/`](spec/) | La norma ([español](spec/okp-0.1.md), [English](spec/okp-0.1.en.md)) y los esquemas JSON |
| [`herramientas/okp/`](herramientas/okp/) | Herramientas de referencia en Python: validar, construir, verificar, buscar |
| [`paquetes/`](paquetes/) | Paquetes fuente de ejemplo |
| [`app/`](app/) | App web de referencia: IA en el navegador, sin internet (WebLLM + transformers.js + SQLite) |
| [`.claude/skills/crear-paquete-okp/`](.claude/skills/crear-paquete-okp/) | Skill para crear paquetes con Claude Code |
| [`docs/`](docs/) | [Hoja de ruta](docs/hoja-de-ruta.md) y [propuestas (RFC)](docs/rfc/), por ejemplo la [red de teléfonos cercanos](docs/rfc/0001-red-de-telefonos.md) |
| [`tests/`](tests/) | Pruebas de conformidad |

## Paquetes disponibles

| Paquete | Fichas | Fuentes | Nivel |
| --- | --- | --- | --- |
| [Guía de OKP](paquetes/okp-guia/) | 6 | Esta norma | Borrador |
| [Entrenamiento general](paquetes/entrenamiento-general/) (sensible) | 22 | Directrices de la OMS 2020 y guías de actividad física de EE. UU. 2018 | Borrador |
| [Agua segura y emergencias](paquetes/agua-y-emergencias/) (sensible) | 19 | CDC y FEMA (EE. UU., dominio público) | Borrador |
| [Montaña y senderismo seguro](paquetes/montana-y-senderismo/) (sensible) | 18 | Parques Nacionales, Servicio Meteorológico y CDC (EE. UU., dominio público) | Borrador |

## Probarlo en 2 minutos

```bash
git clone https://github.com/figueand/okp && cd okp
pip install -e ".[dev]"

okp validar   paquetes/okp-guia
okp construir paquetes/okp-guia --salida dist --modelo okp-prueba-hash   # sin descargas, solo para probar
okp verificar dist/org.okp.guia-0.1.0.okp
okp buscar    dist/org.okp.guia-0.1.0.okp "¿qué contenido puedo publicar?" --prompt
```

Para un paquete real, con el modelo de embeddings de la norma (`intfloat/multilingual-e5-small`):

```bash
pip install -e ".[embeddings]"
okp construir paquetes/okp-guia --salida dist
okp verificar dist/org.okp.guia-0.1.0.okp --publicar
```

## Crear tu paquete con Claude Code

Abrí este repositorio con Claude Code y pedí:

> Usá la skill crear-paquete-okp para armar un paquete sobre *huerta urbana* en español, con fuentes abiertas.

La skill te guía para elegir fuentes con licencia libre, redactar fichas, validarlas, construir el `.okp` y
preparar la publicación. Ver [`.claude/skills/crear-paquete-okp/SKILL.md`](.claude/skills/crear-paquete-okp/SKILL.md).

## Niveles de confianza

| Nivel | Qué significa |
| --- | --- |
| Borrador | Pasa el validador automático |
| Comunidad | Varias personas lo marcaron como útil |
| Revisado | Alguien con experiencia en el tema lo revisó completo, en público |
| Validado | Un profesional del área firmó esa versión exacta |

Las valoraciones son solo positivas. Los errores se reportan en privado al autor, como sugerencia.

## Investigación: ¿en qué teléfonos anda?

Estudio abierto y prospectivo: medimos en qué teléfonos y navegadores funciona la IA sin internet, y cómo cambia con
el tiempo. Probá la [demo](https://figueand.github.io/OKP/), tocá «Contar cómo anduvo en mi teléfono» y pegá el
texto en un [issue](https://github.com/figueand/OKP/issues/new?template=resultado-telefono.md). No se juntan datos
personales. Protocolo y datos en [investigacion/](investigacion/).

## Cómo sumarte

- **Comentá la norma:** abrí un *issue* o una propuesta en [`docs/rfc/`](docs/rfc/).
- **Creá un paquete** de un tema que conozcas y abrí un *pull request* en `paquetes/`.
- **Revisá paquetes** de tu área profesional.
- **Hacé una app compatible** (Android, iOS, escritorio) o adaptá una existente.
- **Traducí** fichas y documentación entre español e inglés.

Ver [CONTRIBUTING.md](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md).

## Licencias

- Código: [Apache 2.0](LICENSE)
- Texto de la norma: CC BY 4.0
- Paquetes de ejemplo: CC BY-SA 4.0 (cada paquete declara la suya en su manifiesto)

Ver [LICENCIAS.md](LICENCIAS.md).

## Proyectos relacionados

[Kiwix](https://kiwix.org) (contenido offline), [llama.cpp](https://github.com/ggml-org/llama.cpp)
(modelos locales), [PocketPal AI](https://github.com/a-ghorbani/pocketpal-ai) y
[OfflineOS](https://github.com/Rapitzo/OfflineOS) (apps de IA en el celular). OKP busca ser un formato común
que cualquiera de estos proyectos pueda adoptar.

---

Creado por [@figueand](https://github.com/figueand) · Mendoza, Argentina.
