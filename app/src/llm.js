// Modelo de lenguaje local con WebLLM (WebGPU). Corre en un worker para no trabar la pantalla.
import { CreateWebWorkerMLCEngine, hasModelInCache, deleteModelAllInfoInCache } from '@mlc-ai/web-llm';
import { t } from './idioma.js';

// Cada opción tiene una versión con números de 16 bits (más chica) y otra de 32 bits para las placas
// de video que no soportan 16 bits (algunos celulares y navegadores).
const OPCIONES = [
  {
    clave: 'liviano', nombre: 'Liviano',
    // Antes era Gemma 3 1B, que solo existe en 16 bits y en algunos celulares da texto ilegible
    // (los números se desbordan). Llama 3.2 1B no tiene ese problema.
    f16: { id: 'Llama-3.2-1B-Instruct-q4f16_1-MLC', nombre: 'Llama 3.2 1B', tam: '900 MB', det: 'det-liviano' },
    f32: { id: 'Llama-3.2-1B-Instruct-q4f32_1-MLC', nombre: 'Llama 3.2 1B', tam: '1,1 GB', det: 'det-compatible' },
    antiguos: ['gemma3-1b-it-q4f16_1-MLC'],
  },
  {
    clave: 'mejor', nombre: 'Mejor',
    f16: { id: 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC', nombre: 'Qwen 2.5 1.5B', tam: '1,6 GB', det: 'det-mejor' },
    f32: { id: 'Qwen2.5-1.5B-Instruct-q4f32_1-MLC', nombre: 'Qwen 2.5 1.5B', tam: '1,9 GB', det: 'det-mejor' },
  },
];

const detalle = (v) => `${v.nombre} · ${t('unos')} ${v.tam} · ${t(v.det)}`;
export let MODELOS = OPCIONES.map((o) => ({ id: o.f16.id, nombre: o.nombre, detalle: detalle(o.f16) }));

/** Devuelve 'f16', 'f32' o null (sin WebGPU) y ajusta la lista de modelos a la placa de video. */
export async function capacidadGPU() {
  if (!('gpu' in navigator)) return null;
  try {
    const a = await navigator.gpu.requestAdapter();
    if (!a) return null;
    const tipo = a.features.has('shader-f16') ? 'f16' : 'f32';
    MODELOS = OPCIONES.map((o) => ({ id: o[tipo].id, nombre: o.nombre, detalle: detalle(o[tipo]) }));
    return tipo;
  } catch {
    return null;
  }
}

export async function hayWebGPU() {
  return !!(await capacidadGPU());
}

/** Nombre corto para mostrar de un id guardado (sirve con cualquiera de las dos versiones). */
export function nombreDe(id) {
  for (const o of OPCIONES) if (o.f16.id === id || o.f32.id === id || o.antiguos?.includes(id)) return o.nombre;
  return id;
}

/** Borra de la memoria del navegador todas las IA descargadas menos `excepto`. Devuelve cuántas borró. */
export async function borrarOtras(excepto) {
  let n = 0;
  const ids = OPCIONES.flatMap((o) => [o.f16.id, o.f32.id, ...(o.antiguos || [])]).filter((id) => id !== excepto);
  for (const id of ids) {
    try { if (await hasModelInCache(id)) { await deleteModelAllInfoInCache(id); n++; } } catch { /* sigue */ }
  }
  return n;
}

export async function enCache(id) {
  try { return await hasModelInCache(id); } catch { return false; }
}

let motor = null;
let motorId = null;

export async function cargar(id, alProgreso = () => {}) {
  if (motor && motorId === id) return motor;
  if (motor) await motor.unload();
  // Borra modelos que la app ya no usa, para liberar espacio en el teléfono.
  for (const viejo of OPCIONES.flatMap((o) => o.antiguos || [])) {
    try { if (await hasModelInCache(viejo)) await deleteModelAllInfoInCache(viejo); } catch { /* sigue igual */ }
  }
  const worker = new Worker(new URL('./llm-worker.js', import.meta.url), { type: 'module' });
  motor = await CreateWebWorkerMLCEngine(worker, id, {
    initProgressCallback: (r) => alProgreso(r.progress, r.text),
  }, {
    // Ventana de 2048 tokens en vez de 4096: la memoria reservada en la placa de video es la mitad. Alcanza para las
    // instrucciones, 2 fichas, la pregunta y una respuesta de 400 tokens.
    context_window_size: 2048,
  });
  motorId = id;
  return motor;
}

/** Pide la respuesta y la va entregando de a pedazos. Si `alPedazo` devuelve false, corta la respuesta.
 * Devuelve el texto y, si el motor los da, los tiempos (tokens por segundo y espera hasta la primera palabra). */
export async function responder(instrucciones, pedido, alPedazo) {
  // Las instrucciones van en el mensaje del usuario: algunos modelos (Gemma) no aceptan rol de sistema.
  const flujo = await motor.chat.completions.create({
    messages: [{ role: 'user', content: `${instrucciones}\n\n${pedido}` }],
    stream: true, stream_options: { include_usage: true }, temperature: 0.2, max_tokens: 400,
  });
  let texto = '';
  let uso = null;
  for await (const parte of flujo) {
    if (parte.usage) uso = parte.usage.extra || null;
    texto += parte.choices[0]?.delta?.content || '';
    if (alPedazo(texto) === false) {
      await motor.interruptGenerate();
      break;
    }
  }
  return { texto, uso };
}

// Prueba estándar de velocidad: el mismo pedido y exactamente 128 tokens de salida en todos los teléfonos, para
// que la velocidad se pueda comparar (protocolo, H2). Devuelve los tiempos del motor.
const PEDIDO_ESTANDAR = 'Explicá en un párrafo, con palabras simples, por qué conviene tomar agua durante una caminata larga en la montaña, y qué señales indican que una persona necesita descansar.';
export async function pruebaEstandar() {
  const r = await motor.chat.completions.create({
    messages: [{ role: 'user', content: PEDIDO_ESTANDAR }],
    temperature: 0, max_tokens: 128, ignore_eos: true, stream: false,
  });
  return r.usage?.extra || null;
}
