// Modelo de lenguaje local con WebLLM (WebGPU). Corre en un worker para no trabar la pantalla.
import { CreateWebWorkerMLCEngine, hasModelInCache } from '@mlc-ai/web-llm';

// Cada opción tiene una versión con números de 16 bits (más chica) y otra de 32 bits para las placas
// de video que no soportan 16 bits (algunos celulares y navegadores).
const OPCIONES = [
  {
    clave: 'liviano', nombre: 'Liviano',
    f16: { id: 'gemma3-1b-it-q4f16_1-MLC', detalle: 'Gemma 3 1B · unos 700 MB · para la mayoría de los celulares' },
    f32: { id: 'Llama-3.2-1B-Instruct-q4f32_1-MLC', detalle: 'Llama 3.2 1B · unos 1,1 GB · versión compatible con tu teléfono' },
  },
  {
    clave: 'mejor', nombre: 'Mejor',
    f16: { id: 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC', detalle: 'Qwen 2.5 1.5B · unos 1,6 GB · celulares de 6 GB o más' },
    f32: { id: 'Qwen2.5-1.5B-Instruct-q4f32_1-MLC', detalle: 'Qwen 2.5 1.5B · unos 1,9 GB · celulares de 6 GB o más' },
  },
];

export let MODELOS = OPCIONES.map((o) => ({ id: o.f16.id, nombre: o.nombre, detalle: o.f16.detalle }));

/** Devuelve 'f16', 'f32' o null (sin WebGPU) y ajusta la lista de modelos a la placa de video. */
export async function capacidadGPU() {
  if (!('gpu' in navigator)) return null;
  try {
    const a = await navigator.gpu.requestAdapter();
    if (!a) return null;
    const tipo = a.features.has('shader-f16') ? 'f16' : 'f32';
    MODELOS = OPCIONES.map((o) => ({ id: o[tipo].id, nombre: o.nombre, detalle: o[tipo].detalle }));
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
  for (const o of OPCIONES) if (o.f16.id === id || o.f32.id === id) return o.nombre;
  return id;
}

export async function enCache(id) {
  try { return await hasModelInCache(id); } catch { return false; }
}

let motor = null;
let motorId = null;

export async function cargar(id, alProgreso = () => {}) {
  if (motor && motorId === id) return motor;
  if (motor) await motor.unload();
  const worker = new Worker(new URL('./llm-worker.js', import.meta.url), { type: 'module' });
  motor = await CreateWebWorkerMLCEngine(worker, id, {
    initProgressCallback: (r) => alProgreso(r.progress, r.text),
  });
  motorId = id;
  return motor;
}

/** Pide la respuesta y la va entregando de a pedazos. */
export async function responder(instrucciones, pedido, alPedazo) {
  // Las instrucciones van en el mensaje del usuario: algunos modelos (Gemma) no aceptan rol de sistema.
  const flujo = await motor.chat.completions.create({
    messages: [{ role: 'user', content: `${instrucciones}\n\n${pedido}` }],
    stream: true, temperature: 0.2, max_tokens: 400,
  });
  let texto = '';
  for await (const parte of flujo) {
    texto += parte.choices[0]?.delta?.content || '';
    alPedazo(texto);
  }
  return texto;
}
