// Modelo de lenguaje local con WebLLM (WebGPU). Corre en un worker para no trabar la pantalla.
import { CreateWebWorkerMLCEngine, hasModelInCache } from '@mlc-ai/web-llm';

export const MODELOS = [
  { id: 'gemma3-1b-it-q4f16_1-MLC', nombre: 'Liviano', detalle: 'Gemma 3 1B · unos 700 MB · para la mayoría de los celulares' },
  { id: 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC', nombre: 'Mejor', detalle: 'Qwen 2.5 1.5B · unos 1,6 GB · celulares de 6 GB o más' },
];

export async function hayWebGPU() {
  if (!('gpu' in navigator)) return false;
  try { return !!(await navigator.gpu.requestAdapter()); } catch { return false; }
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
