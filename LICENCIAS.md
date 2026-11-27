# Licencias

| Parte | Licencia | Archivo |
| --- | --- | --- |
| Código (`herramientas/`, `tests/`) | Apache License 2.0 | [LICENSE](LICENSE) |
| Texto de la norma (`spec/*.md`) y documentación (`docs/`) | Creative Commons Atribución 4.0 (CC BY 4.0) | https://creativecommons.org/licenses/by/4.0/deed.es |
| Esquemas JSON (`spec/*.json`) | Apache License 2.0 | [LICENSE](LICENSE) |
| Paquetes de ejemplo (`paquetes/`) | La que declare cada `paquete.yaml`; por defecto CC BY-SA 4.0 | https://creativecommons.org/licenses/by-sa/4.0/deed.es |

## Componentes de terceros

- Modelo de embeddings de la norma: `intfloat/multilingual-e5-small`, licencia MIT. No se incluye en este repositorio; se descarga al construir paquetes.
- Las apps que usen modelos de lenguaje (Gemma, Llama, Qwen, etc.) deben respetar la licencia o los términos de cada modelo.
