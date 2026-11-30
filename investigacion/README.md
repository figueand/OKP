# Investigación / Research

¿Puede una IA con fuentes funcionar sin internet en un teléfono común? Estudio abierto y prospectivo.
Can source-grounded AI run offline on an ordinary phone? An open, prospective study.

- [Protocolo (español)](protocolo.md) · [Protocol (English)](protocol.en.md) · prerregistro / preregistration: https://osf.io/5rncj
- [Diccionario de datos / Data dictionary](datos/diccionario.md)
- [Resultados / Results](resultados/informe.md) (se genera solo / generated)

## Cómo sumar tu teléfono / Add your phone

1. Abrí / Open https://figueand.github.io/OKP/
2. Probá con IA y, si no anda, con «Solo búsqueda» / Try with AI and, if it fails, with search only.
3. Tocá / Tap «Contar cómo anduvo en mi teléfono», copiá el texto y pegalo en el hilo de Reddit o en un
   [issue](https://github.com/figueand/OKP/issues/new?template=resultado-telefono.md).

## Cómo actualizar los resultados / Updating results

```bash
# desde la raíz del repo / from the repo root
python3 investigacion/scripts/importar.py                                       # junta GitHub + crudos/
PYTHONPATH=herramientas python3 investigacion/scripts/busqueda.py dist/*.okp    # mide la búsqueda
python3 investigacion/scripts/analizar.py                                       # tablas y gráficos
```

Los comentarios de Reddit se copian a mano en `datos/crudos/reddit/` (un archivo por hilo).
Reddit comments are copied by hand into `datos/crudos/reddit/` (one file per thread).
