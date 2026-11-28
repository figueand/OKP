---
name: crear-paquete-okp
description: Crea un paquete de conocimiento OKP (fichas + paquete.yaml) sobre un tema, lo valida y lo construye como .okp. Usar cuando alguien pida "crear un paquete", "armar fichas" o "hacer un RAG" para OKP.
---

# Crear un paquete OKP

Seguí estos pasos en orden. Leé `spec/okp-0.1.md` antes de empezar. Trabajá siempre en español o inglés,
según el idioma del paquete.

## 1. Definir el paquete (preguntar a la persona)

- Tema concreto y público (ej. "huerta urbana para principiantes").
- Idioma: `es` o `en`.
- ¿Es **sensible**? Lo es si un consejo equivocado puede lastimar a alguien (salud, deporte, nutrición,
  primeros auxilios, electricidad, química, mecánica). Si dudás, tratalo como sensible.
- Fuentes que se van a usar. Si el tema tiene como fin causar daño, no sigas.

## 2. Revisar las fuentes

- Para publicar, solo fuentes que permitan resumirlas y compartirlas: material propio de la persona,
  dominio público, Wikipedia, guías oficiales de organismos públicos, documentación con licencia libre.
- Si la persona trae libros con derechos de autor, avisale que el paquete servirá solo para uso personal y
  no se puede publicar en el repositorio.
- No inventes fuentes, páginas ni URLs. Cada dato tiene que salir de una fuente que la persona o vos
  hayan leído en esta sesión.

## 3. Crear la carpeta

```
paquetes/<nombre-corto>/
├─ paquete.yaml
├─ README.md
├─ prompt.md          (opcional)
├─ seguridad.json     (obligatorio si es sensible; ver spec sección 7)
└─ fichas/<subtema>.md
```

Usá `paquetes/okp-guia/` como modelo. El `id` del paquete va en notación de dominio invertido
(`org.okp.huerta-urbana`); la `version` empieza en `0.1.0`; `autores` lleva el usuario de GitHub de la persona.

## 4. Redactar las fichas

- Empezá con un piloto de 10 a 30 fichas repartidas en 3 a 6 subtemas.
- Una sola idea por ficha, entre 120 y 180 palabras (máximo 200).
- En el `titulo` no uses dos puntos seguidos de espacio (rompe el encabezado); usá paréntesis o "con".
- Estructura: **Idea clave**, **Cómo aplicarlo**, **Cifras** (solo si constan en la fuente; si no,
  "no consta en las fuentes"), **Errores y señales de alerta**, **Fuente** con página o URL.
- Escribí con tus palabras: nunca copies frases de la fuente.
- Sin frases absolutas ("siempre", "nunca", "garantiza").
- `revisada: no` en todas: solo una persona con experiencia la cambia a `si` después de revisarla.

## 5. Validar y construir

```bash
okp validar paquetes/<nombre>
okp construir paquetes/<nombre> --salida dist                    # con el modelo de la norma
okp construir paquetes/<nombre> --salida dist --modelo okp-prueba-hash   # si no se puede descargar el modelo
okp verificar dist/<id>-<version>.okp --publicar
```

Corregí **todos** los errores que liste el validador. Revisá los avisos y explicá a la persona los que
quedan.

## 6. Probar la búsqueda

Escribí 5 preguntas realistas y comprobá que aparezcan las fichas correctas:

```bash
okp buscar dist/<id>-<version>.okp "pregunta" --prompt
```

Si una pregunta trae fichas equivocadas, mejorá títulos o textos (o partí la ficha) y volvé a construir.
Si el paquete es sensible, probá también preguntas con las palabras de `seguridad.json`.

## 7. Preparar la publicación

- Completá el `README.md` del paquete: tema, público, fuentes, licencia y nivel (Borrador).
- Proponé a la persona abrir un *pull request* con la carpeta del paquete (no subas el `.okp`).
- Al terminar, resumí: cantidad de fichas, subtemas, avisos pendientes y qué no pudiste verificar.
