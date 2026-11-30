# App web de OKP

App de referencia que usa los paquetes OKP en el navegador del celular, **sin internet** una vez descargada.

**Probala:** https://figueand.github.io/OKP/

## Cómo funciona

1. Descarga el paquete `.okp`, verifica su `sha256` y lo abre con SQLite (wasm, con FTS5).
2. Descarga el buscador de la norma (`multilingual-e5-small`, versión q8, unos 120 MB) con transformers.js.
3. Si el navegador tiene WebGPU, descarga una IA local con WebLLM: **Liviano** (Llama 3.2 1B, unos 900 MB) o
   **Mejor** (Qwen 2.5 1.5B, unos 1,6 GB). Si la placa de video no soporta números de 16 bits, usa versiones de
   32 bits (Llama 3.2 1B o Qwen 2.5 1.5B). Sin WebGPU, o si la IA no arranca, funciona en **modo búsqueda**:
   muestra las fichas que responden.
4. Cada pregunta pasa primero por `seguridad.json` (sin depender de la IA), después por la búsqueda híbrida
   (BM25 + vectores + RRF, umbral 0,82) y recién entonces va a la IA con 3 fichas. La respuesta cita las fichas.

Todo queda guardado en el navegador: la app (service worker), el paquete, el buscador y la IA. Las preguntas no salen del teléfono.

## Desarrollo

```bash
cd app
npm install
npm test              # pruebas del lector (construye paquetes de prueba con Python)
npm run paquetes      # construye los paquetes con el modelo de la norma (pip install -e "..[embeddings]")
npm run dev           # http://localhost:5173
npm run build && npx vite preview
```

## Compatibilidad con la norma

| Requisito (spec, sección 9) | Dónde |
| --- | --- |
| Abre paquetes válidos y rechaza los que no (hash, versión, modelo, rutas) | `src/okp.js` · `Paquete.abrir` |
| Búsqueda de la sección 8 | `src/okp.js` · `Paquete.buscar` |
| Muestra fuentes y aviso de IA en cada respuesta | `src/main.js` · `preguntar` |
| Aplica `seguridad.json` sin depender del modelo | `src/okp.js` · `evaluarSeguridad` |
| Funciona sin conexión | `public/sw.js` + caché de transformers.js y WebLLM |

## Licencias de terceros

WebLLM (Apache 2.0), transformers.js (Apache 2.0), ONNX Runtime Web (MIT), SQLite (dominio público),
fflate (MIT). Modelos: multilingual-e5-small (MIT), Gemma 3 (términos de uso de Gemma), Llama 3.2 1B (licencia comunitaria de Llama 3.2), Qwen 2.5 1.5B (Apache 2.0).

**Por qué no Gemma 3 1B:** en WebLLM solo existe en 16 bits, y en algunos celulares (probado el 30 de noviembre de
2026 en un Android) los números se desbordan y escribe palabras sueltas en muchos alfabetos. La app usa Llama 3.2 1B
y, si una respuesta sale ilegible igual, la corta y muestra las fichas (`textoRoto` en `src/okp.js`).
