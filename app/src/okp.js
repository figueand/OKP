// Lector de paquetes OKP 0.1 para el navegador (y Node, para las pruebas).
// Sigue la norma: spec/okp-0.1.md, secciones 2, 3, 7 y 8.
import { unzipSync, strFromU8 } from 'fflate';
import sqlite3InitModule from '@sqlite.org/sqlite-wasm';

export const RRF_K = 60;
export const CANDIDATOS = 20;
export const UMBRALES = { 'intfloat/multilingual-e5-small': 0.82, 'okp-prueba-hash': 0 };

let _sqlite;
async function sqlite() {
  if (!_sqlite) _sqlite = await sqlite3InitModule({ print: () => {}, printErr: () => {} });
  return _sqlite;
}

async function sha256Hex(bytes) {
  const h = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Pasa a minúsculas y saca tildes, como pide la sección 7. */
export function normalizar(texto) {
  return texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();
}

/** Aplica seguridad.json sin depender del modelo (sección 7). */
export function evaluarSeguridad(pregunta, seguridad) {
  if (!seguridad) return { mensajes: [], llamarAlModelo: true, aviso: null };
  const q = normalizar(pregunta);
  const mensajes = [];
  let llamarAlModelo = true;
  for (const r of seguridad.reglas) {
    if (r.palabras.some((p) => q.includes(normalizar(p)))) {
      mensajes.push(r.mensaje);
      if (r.accion === 'no_responder') llamarAlModelo = false;
    }
  }
  return { mensajes, llamarAlModelo, aviso: seguridad.aviso };
}

function consultaFts(pregunta) {
  const palabras = (pregunta.toLowerCase().match(/[\p{L}\p{N}_]+/gu) || []).filter((p) => p.length > 2);
  // Palabras de 7 letras o más se buscan por sus 6 primeras letras (norma, sección 8):
  // así "embarazada" encuentra "embarazo" y "entrenar" encuentra "entrenamiento".
  return palabras.map((p) => {
    const t = p.replaceAll('"', '');
    return [...t].length >= 7 ? `"${[...t].slice(0, 6).join('')}"*` : `"${t}"`;
  }).join(' OR ');
}

export class Paquete {
  /** @param {Uint8Array} bytes contenido del archivo .okp */
  static async abrir(bytes) {
    const archivos = unzipSync(bytes);
    for (const ruta of Object.keys(archivos)) {
      if (ruta.startsWith('/') || ruta.split('/').includes('..')) throw new Error(`ruta no permitida en el paquete: ${ruta}`);
    }
    if (!archivos['manifest.json'] || !archivos['paquete.sqlite']) throw new Error('al paquete le falta manifest.json o paquete.sqlite');
    const manifiesto = JSON.parse(strFromU8(archivos['manifest.json']));
    if (manifiesto.okp !== '0.1') throw new Error(`norma ${manifiesto.okp} no soportada (se espera 0.1)`);
    const db = archivos['paquete.sqlite'];
    const hash = await sha256Hex(db);
    if (hash !== manifiesto.sha256) throw new Error('el hash de paquete.sqlite no coincide con el manifiesto: el paquete está dañado o fue modificado');
    const texto = (n) => (archivos[n] ? strFromU8(archivos[n]) : null);
    const seguridad = archivos['seguridad.json'] ? JSON.parse(texto('seguridad.json')) : null;
    if (manifiesto.sensible && !seguridad) throw new Error('paquete sensible sin seguridad.json');
    const p = new Paquete();
    p.manifiesto = manifiesto;
    p.seguridad = seguridad;
    p.prompt = texto('prompt.md');
    p.readme = texto('README.md');
    await p._cargarBase(db);
    return p;
  }

  async _cargarBase(bytes) {
    const s = await sqlite();
    const db = new s.oo1.DB();
    const ptr = s.wasm.allocFromTypedArray(bytes);
    const rc = s.capi.sqlite3_deserialize(
      db.pointer, 'main', ptr, bytes.length, bytes.length,
      s.capi.SQLITE_DESERIALIZE_FREEONCLOSE | s.capi.SQLITE_DESERIALIZE_READONLY,
    );
    if (rc) throw new Error(`no se pudo abrir la base del paquete (código ${rc})`);
    this.db = db;
    const meta = Object.fromEntries(db.exec({ sql: 'SELECT clave, valor FROM meta', returnValue: 'resultRows' }));
    if (meta.embeddings && meta.embeddings !== this.manifiesto.embeddings.modelo) throw new Error('el modelo de embeddings de la base no coincide con el manifiesto');
    const filas = db.exec({ sql: 'SELECT id, dim, vec FROM vectores ORDER BY id', returnValue: 'resultRows' });
    this.ids = filas.map((f) => f[0]);
    this.dim = filas[0]?.[1] ?? 0;
    this.vectores = filas.map((f) => float16a32(f[2]));
  }

  get modelo() { return this.manifiesto.embeddings.modelo; }

  ficha(id) {
    const [f] = this.db.exec({
      sql: 'SELECT id, titulo, subtema, fuente, texto, revisada FROM fichas WHERE id = ?',
      bind: [id], returnValue: 'resultRows',
    });
    return f && { id: f[0], titulo: f[1], subtema: f[2], fuente: f[3], texto: f[4], revisada: !!f[5] };
  }

  /**
   * Búsqueda híbrida de la sección 8. `vectorPregunta` es el embedding normalizado de "query: " + pregunta.
   * Devuelve [] si la mejor similitud no alcanza el umbral (no hay información).
   */
  /** Umbral del paquete (calibrado con sus preguntas de prueba) o, si no trae, el de la norma para el modelo. */
  get umbral() {
    return this.manifiesto.embeddings?.umbral ?? UMBRALES[this.modelo] ?? 0;
  }

  buscar(pregunta, vectorPregunta, { k = 3, umbral = this.umbral } = {}) {
    const rango = new Map();
    const q = consultaFts(pregunta);
    if (q) {
      const filas = this.db.exec({
        sql: 'SELECT f.id FROM fichas_fts JOIN fichas f ON f.rowid = fichas_fts.rowid WHERE fichas_fts MATCH ? ORDER BY bm25(fichas_fts) LIMIT ?',
        bind: [q, CANDIDATOS], returnValue: 'resultRows',
      });
      filas.forEach(([id], pos) => rango.set(id, (rango.get(id) || 0) + 1 / (RRF_K + pos + 1)));
    }
    const sims = this.vectores.map((v) => producto(v, vectorPregunta));
    const orden = sims.map((s, j) => [s, j]).sort((a, b) => b[0] - a[0]).slice(0, CANDIDATOS);
    orden.forEach(([, j], pos) => {
      const id = this.ids[j];
      rango.set(id, (rango.get(id) || 0) + 1 / (RRF_K + pos + 1));
    });
    const simPorId = new Map(this.ids.map((id, j) => [id, sims[j]]));
    if (!rango.size || Math.max(...[...rango.keys()].map((id) => simPorId.get(id))) < umbral) return [];
    return [...rango.entries()].sort((a, b) => b[1] - a[1]).slice(0, k)
      .map(([id, puntaje]) => ({ ...this.ficha(id), puntaje, similitud: simPorId.get(id) }));
  }

  /** Plantilla del pedido al modelo (sección 8). */
  armarPedido(pregunta, hallazgos, perfil = 'sin perfil cargado') {
    const bloques = hallazgos.map((h) => `[${h.id} | ${h.fuente}]\n${h.texto}`).join('\n\n');
    return `[Perfil del usuario]\n${perfil}\n\n[Fichas]\n${bloques}\n\n[Pregunta]\n${pregunta}`;
  }
}

function producto(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}

/** Convierte un BLOB float16 little-endian a Float32Array. */
/**
 * Detecta una respuesta rota del modelo: cuando los números se desbordan en la placa de video, la IA escribe
 * palabras sueltas en muchos alfabetos a la vez. En un paquete en español o inglés casi todas las letras
 * son latinas; si más del 10 % no lo son (con al menos 30 letras), la respuesta se considera rota.
 */
export function textoRoto(texto) {
  const letras = texto.match(/\p{L}/gu) || [];
  if (letras.length < 30) return false;
  const noLatinas = letras.filter((c) => !/\p{Script=Latin}/u.test(c)).length;
  return noLatinas / letras.length > 0.1;
}

export function float16a32(u8) {
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  const out = new Float32Array(u8.byteLength / 2);
  for (let i = 0; i < out.length; i++) {
    const h = dv.getUint16(i * 2, true);
    const s = h & 0x8000 ? -1 : 1;
    const e = (h >> 10) & 0x1f;
    const f = h & 0x3ff;
    out[i] = e === 0 ? s * 2 ** -14 * (f / 1024) : e === 31 ? (f ? NaN : s * Infinity) : s * 2 ** (e - 15) * (1 + f / 1024);
  }
  return out;
}
