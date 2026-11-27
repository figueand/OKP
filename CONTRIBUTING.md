# Cómo contribuir a OKP

¡Gracias por sumarte! Este proyecto es abierto, sin fines de lucro, y crece con la comunidad.
*English speakers: issues and pull requests in English are welcome.*

## Formas de contribuir

| Quiero... | Cómo |
| --- | --- |
| Comentar la norma | Abrí un *issue* con la etiqueta `norma` |
| Proponer un cambio a la norma | Copiá `docs/rfc/0000-plantilla.md`, completalo y abrí un *pull request* |
| Publicar un paquete | Agregá su carpeta fuente en `paquetes/` (ver abajo) |
| Revisar un paquete | Comentá en su *pull request* o abrí un *issue* `revision` |
| Hacer una app compatible | Abrí un *issue* `app` para sumarla a la lista |
| Traducir | Fichas, README o la norma, entre español e inglés |

## Publicar un paquete

1. Leé [la norma](spec/okp-0.1.md), sobre todo las secciones 5 (fichas) y 7 (seguridad).
2. Creá `paquetes/<nombre>/` con `paquete.yaml`, `README.md` y `fichas/`. Podés usar la skill de Claude Code `crear-paquete-okp`.
3. Corré `okp validar paquetes/<nombre>` y `pytest` hasta que no haya errores.
4. Abrí un *pull request* con la carpeta fuente. **No subas el `.okp`**: se construye a partir de la fuente.

Requisitos para aceptar un paquete:

- Contenido propio, con cita en cada ficha y licencia libre (recomendada CC BY-SA 4.0).
- Nada copiado de libros, cursos ni sitios con derechos de autor.
- Si es sensible: `seguridad.json` completo y la indicación de quién puede revisarlo.
- Ningún paquete cuyo fin sea causar daño.

## Código

- Python 3.10 o superior, código simple y comentado en español.
- Toda regla que valide datos o tome decisiones de seguridad lleva su test en `tests/`.
- Antes de agregar una dependencia, verificá su licencia y mencionala en el *pull request*.

## Valoraciones positivas

En este proyecto agradecemos en público y corregimos en privado: reconocé el trabajo de otras personas y
reportá los errores como sugerencias concretas.
