// Modelo de embeddings de la norma (sección 4), en el navegador con transformers.js.
// La versión cuantizada q8 coincide con la de Python (coseno ≥ 0,99 en las fichas probadas).
import { pipeline, env } from '@huggingface/transformers';

env.allowLocalModels = false;
env.useBrowserCache = true;
// El motor ONNX se sirve desde la propia app (no desde un CDN) para que funcione sin internet.
if (typeof location !== 'undefined' && env.backends?.onnx?.wasm) {
  const base = new URL('./ort/', location.href).href;
  const sufijo = 'gpu' in navigator || !/^((?!chrome|android).)*safari/i.test(navigator.userAgent) ? '.asyncify' : '';
  env.backends.onnx.wasm.wasmPaths = {
    mjs: `${base}ort-wasm-simd-threaded${sufijo}.mjs`,
    wasm: `${base}ort-wasm-simd-threaded${sufijo}.wasm`,
  };
}

const MODELOS = { 'intfloat/multilingual-e5-small': 'Xenova/multilingual-e5-small' };
const cache = new Map();

export function soportado(modelo) {
  return modelo in MODELOS;
}

export async function cargar(modelo, alProgreso = () => {}) {
  if (!soportado(modelo)) throw new Error(`modelo de embeddings no soportado en la app: ${modelo}`);
  if (!cache.has(modelo)) {
    cache.set(modelo, pipeline('feature-extraction', MODELOS[modelo], {
      dtype: 'q8',
      progress_callback: (e) => { if (e.status === 'progress' && e.total) alProgreso(e.loaded, e.total, e.file); },
    }));
  }
  const ext = await cache.get(modelo);
  return async (pregunta) => {
    const t = await ext(`query: ${pregunta}`, { pooling: 'mean', normalize: true });
    return Float32Array.from(t.data);
  };
}
