// Registro de la prueba en este teléfono, para la investigación (docs/telefonos.md).
// Nada se envía solo: la persona ve el texto, lo copia y lo pega donde quiera (Reddit o GitHub).
// No guarda preguntas ni respuestas: solo datos del equipo y tiempos.
const CLAVE = 'okp-prueba';

const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch { return {}; } };
const guardar = (r) => { try { localStorage.setItem(CLAVE, JSON.stringify(r)); } catch { /* sin espacio: no importa */ } };

let r = leer();
// Número al azar de este navegador: permite contar cada teléfono una sola vez aunque mande varios resultados.
// No identifica a la persona.
if (!r.id) r.id = Math.random().toString(36).slice(2, 10);
// eslint-disable-next-line no-undef
const VERSION = typeof __VERSION_APP__ === 'string' ? __VERSION_APP__ : 'local';

// Si la app se cerró con la IA cargando o respondiendo, casi seguro se trabó el teléfono o el navegador la cerró.
if (r.ia?.estado === 'cargando') r.ia.estado = 'no terminó de cargar (¿se trabó o se cerró?)';
if (r.ia?.estado === 'respondiendo') r.ia.estado = 'se cortó mientras respondía (¿se trabó o se cerró?)';
guardar(r);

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
  return e;
}

// La última IA que se intentó queda guardada aunque después se use el modo búsqueda: si trabó el teléfono,
// ese dato es el que más importa.
export function iaCargando(id) {
  r = { ...r, modo: 'IA', ia: { id, estado: 'cargando', inicio: Date.now() }, respuestas: [] };
  guardar(r);
}
export function iaLista(segundos) {
  r.ia = { ...r.ia, estado: 'cargó bien', segundos_carga: Math.round(segundos) };
  delete r.ia.inicio;
  guardar(r);
}
export function iaFallo(mensaje) {
  r.ia = { ...r.ia, estado: `no arrancó: ${String(mensaje).slice(0, 160)}` };
  delete r.ia.inicio;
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
export function respuesta(uso, roto) {
  if (!r.ia || r.modo !== 'IA') return;
  r.ia.estado = 'cargó bien';
  r.respuestas = [...(r.respuestas || []), {
    tps: uso?.decode_tokens_per_s ? +uso.decode_tokens_per_s.toFixed(1) : null,
    ttft: uso?.time_to_first_token_s ? +uso.time_to_first_token_s.toFixed(1) : null,
    roto: !!roto,
  }].slice(-20);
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
    `- Carga / Load: ${ia.estado}${ia.segundos_carga ? ` (${ia.segundos_carga} s)` : ''}`,
    `- Respuestas / Answers: ${rs.length}${rs.length ? ` · tokens/s: ${mediana(rs.map((x) => x.tps)) ?? '-'} · 1.ª palabra / first token: ${mediana(rs.map((x) => x.ttft)) ?? '-'} s · ilegibles / garbled: ${rs.filter((x) => x.roto).length}` : ''}`,
    `- Búsqueda / Search: ${r.busquedas?.length ? `${mediana(r.busquedas)} ms` : '-'}`,
    `- Fecha / Date: ${new Date().toISOString().slice(0, 10)}`,
    `- Versión / Version: ${VERSION} · id ${r.id}`,
    '- Comentario / Comment: ',
  ];
  return lineas.join('\n');
}
