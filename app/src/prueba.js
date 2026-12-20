// Registro de la prueba en este teléfono, para la investigación (docs/telefonos.md).
// Nada se envía solo: la persona ve el texto, lo copia y lo pega donde quiera (Reddit o GitHub).
// No guarda preguntas ni respuestas: solo datos del equipo y tiempos.
const CLAVE = 'okp-prueba';

const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch { return {}; } };
const guardar = (r) => { try { localStorage.setItem(CLAVE, JSON.stringify(r)); } catch { /* sin espacio: no importa */ } };

let r = leer();
// Número al azar de este navegador (la «instalación»: teléfono + navegador). Permite contar cada instalación una
// sola vez aunque mande varios resultados. No identifica a la persona.
if (!r.id) r.id = Math.random().toString(36).slice(2, 10);
// eslint-disable-next-line no-undef
const VERSION = typeof __VERSION_APP__ === 'string' ? __VERSION_APP__ : 'local';

// Si la app se cerró con la IA cargando o respondiendo, quedó «interrumpida»: se trabó el teléfono, el navegador la
// cerró, o la persona cambió de app o la cerró. Por eso también se anota si la pestaña quedó oculta.
if (r.ia?.estado === 'cargando') cerrarIntento('interrumpida mientras cargaba');
if (r.ia?.estado === 'respondiendo') cerrarIntento('interrumpida mientras respondía');
guardar(r);

function cerrarIntento(estado) {
  r.ia.estado = estado;
  delete r.ia.inicio;
  if (!r.ia.primero) r.ia.primero = estado;
}

// Si la pestaña se oculta con la IA trabajando, la interrupción puede no ser una traba del teléfono.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && ['cargando', 'respondiendo'].includes(r.ia?.estado)) {
    r.ia.oculta = true;
    guardar(r);
  }
});

/** Datos del equipo que el navegador deja ver. Chrome en Android da el modelo del teléfono; Firefox no. */
export async function equipo() {
  const e = {
    navegador: navigator.userAgent,
    memoria_gb: navigator.deviceMemory ?? null, // el navegador lo redondea y no pasa de 8
    nucleos: navigator.hardwareConcurrency ?? null,
    pantalla: `${screen.width}x${screen.height} @${devicePixelRatio}`,
  };
  try {
    const d = await navigator.userAgentData?.getHighEntropyValues(['model', 'platform', 'platformVersion', 'fullVersionList']);
    if (d) {
      e.modelo = d.model || null;
      e.sistema = `${d.platform} ${d.platformVersion}`.trim();
      e.navegador = (d.fullVersionList || []).filter((b) => !/Not.?A.?Brand/i.test(b.brand)).map((b) => `${b.brand} ${b.version}`).join(', ') || e.navegador;
    }
  } catch { /* no disponible */ }
  try {
    const a = navigator.gpu && await navigator.gpu.requestAdapter();
    if (a) {
      const i = a.info || {};
      e.gpu = [i.vendor, i.architecture, i.description].filter(Boolean).join(' · ') || 'sí (sin nombre)';
      e.gpu_f16 = a.features.has('shader-f16');
      e.gpu_buffer_mb = Math.round(a.limits.maxBufferSize / 2 ** 20);
    } else e.gpu = 'sin WebGPU';
  } catch { e.gpu = 'sin WebGPU'; }
  try {
    const b = await navigator.getBattery?.();
    if (b) e.bateria = `${Math.round(b.level * 100)} %${b.charging ? ' · cargando / charging' : ''}`;
  } catch { /* no disponible */ }
  return e;
}

// La última IA que se intentó queda guardada aunque después se use el modo búsqueda: si trabó el teléfono,
// ese dato es el que más importa.
export function iaCargando(id) {
  // Los intentos se cuentan por modelo; el resultado del primero queda guardado (los fracasos no se esconden).
  const mismo = r.ia?.id === id;
  r = { ...r, modo: 'IA', ia: { id, estado: 'cargando', inicio: Date.now(), intentos: (mismo ? r.ia.intentos || 0 : 0) + 1,
    primero: mismo ? r.ia.primero : undefined, oculta: false }, respuestas: mismo ? r.respuestas || [] : [], estandar: mismo ? r.estandar : undefined };
  guardar(r);
}
export function iaLista(segundos) {
  r.ia = { ...r.ia, estado: 'cargó bien', segundos_carga: Math.round(segundos) };
  delete r.ia.inicio;
  if (!r.ia.primero) r.ia.primero = 'cargó bien';
  guardar(r);
}
export function iaFallo(mensaje) {
  r.ia = { ...r.ia, estado: `no arrancó: ${String(mensaje).slice(0, 160)}` };
  delete r.ia.inicio;
  if (!r.ia.primero) r.ia.primero = 'no arrancó';
  guardar(r);
}
export function sinIA() {
  r = { ...r, modo: 'solo búsqueda' };
  guardar(r);
}

export function respondiendo() {
  if (!r.ia || r.modo !== 'IA') return;
  r.ia.estado = 'respondiendo';
  guardar(r);
}
/** Al terminar una respuesta. `uso` es usage.extra de WebLLM (puede faltar). */
export function respuesta(uso, roto, nego = false) {
  if (!r.ia || r.modo !== 'IA') return;
  r.ia.estado = 'cargó bien';
  r.respuestas = [...(r.respuestas || []), {
    tps: uso?.decode_tokens_per_s ? +uso.decode_tokens_per_s.toFixed(1) : null,
    ttft: uso?.time_to_first_token_s ? +uso.time_to_first_token_s.toFixed(1) : null,
    prefill: uso?.prefill_tokens_per_s ? +uso.prefill_tokens_per_s.toFixed(1) : null,
    roto: !!roto,
    nego: !!nego,
  }].slice(-20);
  guardar(r);
}
/** Velocidad de lectura del pedido (tokens/s) medida en este teléfono con esta IA, o null si todavía no se midió. */
export function lectura() {
  const v = [...(r.respuestas || []).map((x) => x.prefill), r.estandar?.prefill].filter((x) => typeof x === 'number' && x > 0);
  return v.length ? mediana(v) : null;
}

/** Cómo preparó la persona el teléfono antes de cargar la IA (covariable, protocolo 1.2). */
export function preparacion(p) {
  r.preparacion = p;
  guardar(r);
}

/** Resultado de la prueba estándar de velocidad (mismo pedido y 128 tokens en todos los teléfonos). */
export function estandar(uso) {
  if (!r.ia) return;
  r.ia.estado = 'cargó bien';
  r.estandar = uso ? {
    tps: +(uso.decode_tokens_per_s || 0).toFixed(1),
    ttft: +(uso.time_to_first_token_s || 0).toFixed(1),
    prefill: +(uso.prefill_tokens_per_s || 0).toFixed(1),
  } : null;
  guardar(r);
}

export function busqueda(ms) {
  r.busquedas = [...(r.busquedas || []), Math.round(ms)].slice(-20);
  guardar(r);
}

const mediana = (xs) => {
  const v = xs.filter((x) => typeof x === 'number').sort((a, b) => a - b);
  return v.length ? v[Math.floor(v.length / 2)] : null;
};

/** Texto para pegar, en español e inglés a la vez (las etiquetas van en los dos idiomas). */
export async function informe() {
  const e = await equipo();
  const ia = r.ia || { id: 'ninguna probada / none tried', estado: '-' };
  const rs = r.respuestas || [];
  const lineas = [
    'OKP · resultado en mi teléfono / my phone result',
    `- Teléfono / Phone: ${e.modelo || '(escribilo / type it)'}`,
    `- Sistema / OS: ${e.sistema || '-'}`,
    `- Navegador / Browser: ${e.navegador}`,
    `- Memoria / RAM (aprox.): ${e.memoria_gb ? `${e.memoria_gb} GB` : '-'} · núcleos / cores: ${e.nucleos ?? '-'}`,
    `- GPU: ${e.gpu}${e.gpu_f16 !== undefined ? ` · f16: ${e.gpu_f16 ? 'sí/yes' : 'no'} · buffer ${e.gpu_buffer_mb} MB` : ''}`,
    `- Modo ahora / Current mode: ${r.modo === 'IA' ? 'IA' : r.modo ? 'solo búsqueda / search only' : '-'}`,
    `- Última IA probada / Last model tried: ${ia.id}`,
    `- Carga / Load: ${{ respondiendo: 'respondiendo ahora, sin terminar / answering now, not finished', cargando: 'cargando ahora / loading now' }[ia.estado] || ia.estado}${ia.segundos_carga ? ` (${ia.segundos_carga} s)` : ''}`,
    `- Intentos / Attempts: ${ia.intentos ?? '-'} · primero / first: ${ia.primero || '-'} · pestaña oculta / tab hidden: ${ia.oculta ? 'sí/yes' : 'no'}`,
    `- Prueba estándar / Standard test: ${r.estandar ? `${r.estandar.tps} tokens/s · 1.ª palabra / first token: ${r.estandar.ttft} s · lectura / prefill: ${r.estandar.prefill} tokens/s` : '-'}`,
    `- Respuestas / Answers: ${rs.length}${rs.length ? ` · tokens/s: ${mediana(rs.map((x) => x.tps)) ?? '-'} · 1.ª palabra / first token: ${mediana(rs.map((x) => x.ttft)) ?? '-'} s · ilegibles / garbled: ${rs.filter((x) => x.roto).length} · «no tengo información» con fichas / false refusals: ${rs.filter((x) => x.nego).length}` : ''}`,
    `- Búsqueda / Search: ${r.busquedas?.length ? `${mediana(r.busquedas)} ms` : '-'}`,
    `- Batería / Battery: ${e.bateria || '-'}`,
    `- Preparación / Prep: ${r.preparacion ? `reinició / restarted: ${r.preparacion.reinicio ? 'sí/yes' : 'no'} · cerró apps / closed apps: ${r.preparacion.apps ? 'sí/yes' : 'no'} · ahorro apagado / saver off: ${r.preparacion.ahorro ? 'sí/yes' : 'no'} · libre / free: ${r.preparacion.libre_gb ?? '-'} GB` : '-'}`,
    `- Fecha / Date: ${new Date().toISOString().slice(0, 10)}`,
    `- Versión / Version: ${VERSION} · id ${r.id}`,
    '- Comentario / Comment: ',
  ];
  return lineas.join('\n');
}

// ---------- Enviar sin cuenta ----------
// Manda el mismo texto que ve la persona a una base abierta (Firestore, proyecto okp-resultados), solo cuando toca
// «Enviar». No pide cuenta. Las reglas de la base solo aceptan estos campos y no dejan cambiar ni borrar nada.
const BASE = 'https://firestore.googleapis.com/v1/projects/okp-resultados/databases/(default)/documents';

export async function enviar(texto, idioma) {
  const doc = Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) => b.toString(16).padStart(2, '0')).join('');
  const s = (v) => ({ stringValue: v });
  const res = await fetch(`${BASE}:commit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      writes: [{
        update: {
          name: `projects/okp-resultados/databases/(default)/documents/resultados/${doc}`,
          fields: { texto: s(texto), id_prueba: s(String(r.id)), version: s(String(VERSION)), idioma: s(idioma) },
        },
        updateTransforms: [{ fieldPath: 'fecha', setToServerValue: 'REQUEST_TIME' }],
        currentDocument: { exists: false },
      }],
    }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  r.enviados = (r.enviados || 0) + 1;
  guardar(r);
}
