import { Paquete, evaluarSeguridad, textoRoto } from './okp.js';
import * as embeddings from './embeddings.js';
import * as llm from './llm.js';
import * as prueba from './prueba.js';
import { t, idioma, aplicar as aplicarIdioma, cambiar as cambiarIdioma } from './idioma.js';

const $ = (id) => document.getElementById(id);
const CONFIG = 'okp-config';
const CACHE_PROPIOS = 'okp-paquetes-propios';

const SUGERENCIAS = {
  'org.okp.entrenamiento-general': [
    'Nunca hice ejercicio, ¿cómo empiezo?',
    '¿Cuántas repeticiones hago para ganar fuerza?',
    '¿Cómo sé si estoy trotando muy fuerte?',
    'Mi abuela se cae seguido, ¿qué ejercicios le sirven?',
  ],
  'org.okp.agua-y-emergencias': [
    '¿Cuántas gotas de lavandina pongo por litro?',
    '¿Cuántos minutos hay que hervir el agua?',
    '¿Qué pongo en una mochila de emergencia?',
    '¿A qué distancia de la casa pongo el generador?',
  ],
  'org.okp.montana-y-senderismo': [
    'Empezó a tronar y estoy en la montaña, ¿qué hago?',
    '¿Qué llevo en la mochila para un día de caminata?',
    '¿Cómo caliento a alguien con hipotermia?',
    '¿Cómo distingo un golpe de calor?',
  ],
  'org.okp.water-and-emergencies': [
    'How many drops of bleach per liter of water?',
    'How many minutes do I need to boil water?',
    'What should I put in an emergency go-bag?',
    'How far from the house should the generator be?',
  ],
  'org.okp.mountain-and-hiking': [
    'It started thundering and I\'m on the mountain, what do I do?',
    'What should I carry in my backpack for a day hike?',
    'How do I warm up someone with hypothermia?',
    'How can I tell if it\'s heat stroke?',
  ],
  'org.okp.exercise-basics': [
    'I\'ve never exercised, where do I start?',
    'How many reps should I do in each set?',
    'How do I know if I\'m jogging too hard?',
    'My grandmother falls often, what exercises help her?',
  ],
  'org.okp.guide': ['What is an OKP pack?', 'How do I write a good card?', 'What content can be published?'],
  'org.okp.guia': ['¿Qué es un paquete OKP?', '¿Cómo escribo una buena ficha?', '¿Qué contenido puedo publicar?'],
};

// Reglas para la IA, en el idioma del paquete (no en el de la interfaz).
const INSTRUCCIONES_BASE = {
  es: `Reglas para responder:
- Usá solo la información de las fichas. No agregues datos que no estén en ellas.
- Después de cada dato, citá el identificador de la ficha entre corchetes, por ejemplo [eg-fuerza-series-001].
- Respondé en 3 a 6 oraciones, claras y simples, en español.
- Si las fichas no responden la pregunta, decí: "No tengo información sobre eso en este paquete."`,
  en: `Rules for answering:
- Use only the information in the cards. Do not add facts that are not in them.
- After each fact, cite the card identifier in square brackets, for example [we-water-boil-001].
- Answer in 3 to 6 clear, simple sentences, in English.
- If the cards do not answer the question, say: "I have no information about that in this pack."`,
};

const estado = { paquete: null, buscar: null, modelo: null, indice: [], elegido: null, archivoPropio: null };

// ---------- Conexión ----------
function mostrarConexion() {
  const sinRed = !navigator.onLine;
  $('conexion').textContent = sinRed ? t('sin-red') : t('con-red');
  $('conexion').classList.toggle('sin-red', sinRed);
}
addEventListener('online', mostrarConexion);
addEventListener('offline', mostrarConexion);

// ---------- Utilidades ----------
const escapar = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const mb = (b) => (b < 1e6 ? `${Math.max(1, Math.round(b / 1e3))} KB` : `${Math.round(b / 1e6)} MB`);
const leerConfig = () => { try { return JSON.parse(localStorage.getItem(CONFIG)) || null; } catch { return null; } };
const guardarConfig = (c) => localStorage.setItem(CONFIG, JSON.stringify(c));

function progreso(fraccion, texto) {
  $('progreso').hidden = false;
  $('progreso-relleno').style.width = `${Math.round(Math.min(1, Math.max(0, fraccion)) * 100)}%`;
  $('progreso-texto').textContent = texto;
}

function mostrar(pantalla) {
  $('pantalla-preparar').hidden = pantalla !== 'preparar';
  $('pantalla-chat').hidden = pantalla !== 'chat';
  $('app').focus();
}

// ---------- Pantalla de preparación ----------
function opcion(nombreGrupo, valor, titulo, detalle, { marcado = false, deshabilitado = false, etiqueta = '' } = {}) {
  const l = document.createElement('label');
  l.className = 'opcion';
  l.innerHTML = `<input type="radio" name="${nombreGrupo}" value="${escapar(valor)}" ${marcado ? 'checked' : ''} ${deshabilitado ? 'disabled' : ''}>
    <strong>${escapar(titulo)}${etiqueta}</strong><span>${escapar(detalle)}</span>`;
  return l;
}

async function armarPreparar() {
  const config = leerConfig();
  try {
    estado.indice = await (await fetch('./paquetes/index.json')).json();
  } catch {
    estado.indice = [];
  }
  const lista = $('lista-paquetes');
  lista.replaceChildren();
  // Primero los paquetes en el idioma de la interfaz; por defecto, el que tiene más fichas en ese idioma.
  const deIdioma = (p) => (p.idioma === idioma ? 0 : 1);
  const ordenados = [...estado.indice].sort((a, b) => deIdioma(a) - deIdioma(b) || b.fichas - a.fichas);
  const porDefecto = ordenados[0]?.archivo;
  ordenados.forEach((p) => {
    const etiqueta = p.sensible && p.fichas_revisadas < p.fichas ? `<span class="etiqueta">${t('etiqueta-borrador')}</span>` : '';
    lista.append(opcion('paquete', p.archivo, p.nombre,
      `${p.descripcion} · ${p.fichas} ${t('fichas')} · ${mb(p.bytes)} · ${t('idioma-' + p.idioma)}`,
      { marcado: (config?.paquete ?? porDefecto) === p.archivo, etiqueta }));
  });
  if (!estado.indice.length) lista.innerHTML = `<p class="nota">${t('sin-indice')}</p>`;

  const gpu = await llm.hayWebGPU();
  const modelos = $('lista-modelos');
  modelos.replaceChildren();
  if (!gpu) {
    $('aviso-webgpu').hidden = false;
    $('aviso-webgpu').textContent = t('sin-webgpu');
  }
  const guardado = config?.modelo;
  const elegido = guardado && guardado !== 'ninguno' && !llm.MODELOS.some((m) => m.id === guardado)
    ? llm.MODELOS.find((m) => m.nombre === llm.nombreDe(guardado))?.id
    : guardado ?? (gpu ? llm.MODELOS[0].id : 'ninguno');
  for (const m of llm.MODELOS) {
    const listo = gpu && (await llm.enCache(m.id));
    modelos.append(opcion('modelo', m.id, m.nombre, m.detalle, {
      marcado: elegido === m.id && gpu, deshabilitado: !gpu,
      etiqueta: listo ? `<span class="etiqueta lista">${t('descargado')}</span>` : '',
    }));
  }
  modelos.append(opcion('modelo', 'ninguno', t('solo-busqueda'), t('solo-busqueda-det'),
    { marcado: elegido === 'ninguno' || !gpu }));
  mostrarPreparacion();
}

$('abrir-archivo').addEventListener('change', async (e) => {
  const f = e.target.files?.[0];
  if (!f) return;
  const bytes = new Uint8Array(await f.arrayBuffer());
  try {
    const p = await Paquete.abrir(bytes);
    const cache = await caches.open(CACHE_PROPIOS);
    await cache.put(`./propios/${encodeURIComponent(f.name)}`, new Response(bytes));
    estado.archivoPropio = `propio:${f.name}`;
    const lista = $('lista-paquetes');
    lista.querySelectorAll('input').forEach((i) => { i.checked = false; });
    lista.prepend(opcion('paquete', estado.archivoPropio, p.manifiesto.nombre, `${t('archivo-propio')} · ${p.manifiesto.fichas} ${t('fichas')}`, { marcado: true }));
  } catch (err) {
    mostrarError(t('archivo-invalido', { e: err.message }));
  }
});

function mostrarError(texto) {
  $('error-preparar').hidden = !texto;
  $('error-preparar').textContent = texto || '';
}

async function bytesDelPaquete(archivo) {
  if (archivo.startsWith('propio:')) {
    const r = await (await caches.open(CACHE_PROPIOS)).match(`./propios/${encodeURIComponent(archivo.slice(7))}`);
    if (!r) throw new Error('no se encontró el archivo propio guardado; volvé a abrirlo');
    return new Uint8Array(await r.arrayBuffer());
  }
  const r = await fetch(`./paquetes/${archivo}`);
  if (!r.ok) throw new Error(`no se pudo descargar el paquete (${r.status})`);
  return new Uint8Array(await r.arrayBuffer());
}

// ---------- Pantalla prendida durante la descarga ----------
// Si la pantalla se apaga o se cambia de app, el celular puede pausar la descarga.
let bloqueoPantalla = null;
let descargando = false;

async function pedirPantallaPrendida() {
  try {
    if ('wakeLock' in navigator && document.visibilityState === 'visible') {
      bloqueoPantalla = await navigator.wakeLock.request('screen');
      return true;
    }
  } catch (err) {
    console.warn('No se pudo mantener la pantalla prendida:', err);
  }
  return false;
}

async function empezarDescarga() {
  descargando = true;
  const ok = await pedirPantallaPrendida();
  $('aviso-pantalla').textContent = ok
    ? t('pantalla-ok')
    : t('pantalla-no');
  $('aviso-pantalla').hidden = false;
}

function terminarDescarga() {
  descargando = false;
  $('aviso-pantalla').hidden = true;
  bloqueoPantalla?.release().catch(() => {});
  bloqueoPantalla = null;
}

// El celular suelta el bloqueo al cambiar de app: se vuelve a pedir al regresar.
document.addEventListener('visibilitychange', () => {
  if (descargando && document.visibilityState === 'visible') pedirPantallaPrendida();
});

async function preparar({ automatico = false } = {}) {
  const archivo = automatico ? leerConfig().paquete : document.querySelector('input[name=paquete]:checked')?.value;
  let modelo = automatico ? leerConfig().modelo : document.querySelector('input[name=modelo]:checked')?.value;
  if (modelo && modelo !== 'ninguno') {
    // Ajusta un modelo guardado a la versión que soporta esta placa de video (16 o 32 bits).
    if (!(await llm.capacidadGPU())) modelo = 'ninguno';
    else modelo = llm.MODELOS.find((m) => m.id === modelo || m.nombre === llm.nombreDe(modelo))?.id ?? 'ninguno';
  }
  if (!archivo) return mostrarError(t('elegi-tema'));
  mostrarError('');
  $('preparar').disabled = true;
  $('aviso-memoria').hidden = true;
  await empezarDescarga();
  try {
    progreso(0.02, t('paso1'));
    estado.paquete = await Paquete.abrir(await bytesDelPaquete(archivo));
    if (!embeddings.soportado(estado.paquete.modelo)) throw new Error(`este paquete usa el modelo "${estado.paquete.modelo}", que la app no soporta (¿es un paquete de prueba?)`);

    progreso(0.05, t('paso2'));
    estado.buscar = await embeddings.cargar(estado.paquete.modelo, (c, tot) =>
      progreso(0.05 + 0.25 * (c / tot), t('paso2b', { a: mb(c), b: mb(tot) })));

    estado.modelo = modelo === 'ninguno' ? null : modelo;
    estado.avisoModelo = '';
    if (estado.modelo) {
      progreso(0.3, t('paso3'));
      prueba.iaCargando(estado.modelo);
      prueba.preparacion({ reinicio: $('prep-reinicio').checked, apps: $('prep-apps').checked,
        ahorro: $('prep-ahorro').checked, libre_gb: await espacioLibreGB() });
      const inicio = performance.now();
      try {
        await llm.cargar(estado.modelo, (f, texto) =>
          progreso(0.3 + 0.7 * f, t('paso3b', { t: texto.replace(/Fetching param cache\[(\d+)\/(\d+)\]/, t('parte')).slice(0, 120) })));
        prueba.iaLista((performance.now() - inicio) / 1000);
      } catch (err) {
        prueba.iaFallo(err.message);
        // Si la IA no arranca en este teléfono, la app sigue en modo búsqueda en vez de quedar trabada.
        console.error(err);
        estado.modelo = null;
        estado.avisoModelo = t('ia-no-arranco', { e: err.message });
      }
    }
    if (!estado.modelo) prueba.sinIA();
    progreso(1, t('listo'));
    estado.archivo = archivo;
    guardarConfig({ paquete: archivo, modelo });
    abrirChat();
  } catch (err) {
    console.error(err);
    mostrarError(t('no-preparar', { e: err.message }));
    if (automatico) { await armarPreparar(); mostrar('preparar'); }
  } finally {
    terminarDescarga();
    $('preparar').disabled = false;
  }
}
$('preparar').addEventListener('click', () => preparar());

// ---------- Preparar el teléfono ----------
async function espacioLibreGB() {
  try {
    const { quota, usage } = await navigator.storage.estimate();
    return Math.round(((quota - usage) / 1e9) * 10) / 10;
  } catch { return null; }
}
async function mostrarEspacio() {
  const libre = await espacioLibreGB();
  $('espacio').textContent = libre == null ? '' : t('espacio', { n: libre });
}
function mostrarPreparacion() {
  const ia = document.querySelector('input[name=modelo]:checked')?.value;
  $('preparacion').hidden = !ia || ia === 'ninguno';
  if (!$('preparacion').hidden) mostrarEspacio();
}
document.addEventListener('change', (e) => { if (e.target.name === 'modelo') mostrarPreparacion(); });
$('liberar-espacio').addEventListener('click', async () => {
  const elegido = document.querySelector('input[name=modelo]:checked')?.value;
  $('espacio').textContent = t('borrando');
  const n = await llm.borrarOtras(elegido);
  await mostrarEspacio();
  $('espacio').textContent = `${n ? t('borradas', { n }) : t('no-borradas')}${$('espacio').textContent}`;
  await armarPreparar();
  document.querySelector(`input[name=modelo][value="${elegido}"]`)?.click();
});

// ---------- Chat ----------
// Botón «Pasar a …» de una respuesta que vino de otro paquete.
document.addEventListener('click', (e) => {
  const archivo = e.target.closest?.('[data-pasar]')?.dataset.pasar;
  const otro = archivo && otrosAbiertos.get(archivo);
  if (!otro) return;
  if (estado.archivo) otrosAbiertos.set(estado.archivo, estado.paquete);
  otrosAbiertos.delete(archivo);
  estado.paquete = otro;
  estado.archivo = archivo;
  guardarConfig({ ...leerConfig(), paquete: archivo });
  abrirChat();
});

function abrirChat() {
  const m = estado.paquete.manifiesto;
  $('tema-actual').textContent = `${m.nombre} · ${m.fichas} ${t('fichas')}`;
  $('modelo-actual').textContent = estado.modelo
    ? t('ia-en-tel', { m: llm.nombreDe(estado.modelo) })
    : estado.avisoModelo || t('modo-busqueda');
  $('aviso-borrador').hidden = !(m.sensible && m.fichas_revisadas < m.fichas);
  const sug = SUGERENCIAS[m.id] || [];
  $('sugerencias').replaceChildren(...sug.map((s) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = s;
    b.addEventListener('click', () => preguntar(s));
    return b;
  }));
  mostrar('chat');
}

$('cambiar').addEventListener('click', async () => { await armarPreparar(); $('progreso').hidden = true; mostrar('preparar'); });

$('formulario').addEventListener('submit', (e) => {
  e.preventDefault();
  const q = $('pregunta').value.trim();
  if (q) preguntar(q);
});
$('pregunta').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('formulario').requestSubmit(); }
});
$('pregunta').addEventListener('input', (e) => { e.target.style.height = 'auto'; e.target.style.height = `${e.target.scrollHeight}px`; });

function citasConEnlaces(texto, idsValidos, n) {
  return escapar(texto).replace(/\[([a-z0-9-]+-\d{3})\]/g, (todo, id) =>
    idsValidos.includes(id) ? `<a class="cita" href="#f-${n}-${id}">${id}</a>` : todo);
}

/** Versión corta de una ficha para la IA: cada parte (idea, pasos, cifras, alertas) hasta `max` palabras. */
function fichaCorta(texto, max = 45) {
  return texto.split(/\n\s*\n/)
    .filter((par) => !/^\*\*(Fuente|Source):\*\*/i.test(par.trim()) && !/no consta en las fuentes|give no figure/i.test(par))
    .map((par) => {
      const pal = par.trim().split(/\s+/);
      return pal.length > max ? `${pal.slice(0, max).join(' ')}…` : pal.join(' ');
    }).join('\n');
}

/** Lo que se muestra arriba en modo búsqueda: la idea clave y, si la ficha los trae, los pasos. */
function resumenFicha(h, n) {
  const parte = (nombres) => (h.texto.match(new RegExp(`\\*\\*(?:${nombres}):\\*\\*\\s*([^\\n]+)`)) || [])[1];
  const mayuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const idea = parte('Idea clave|Key idea') || h.texto.slice(0, 300);
  const pasos = parte('Cómo aplicarlo|How to apply');
  return `<p class="texto">${escapar(mayuscula(idea))} <a class="cita" href="#f-${n}-${h.id}">${h.id}</a></p>`
    + (pasos ? `<p class="texto pasos">${escapar(mayuscula(pasos))}</p>` : '');
}

// ---------- Buscar en los otros paquetes ----------
// Si el paquete abierto no tiene la respuesta, se busca en los demás que usan el mismo modelo de búsqueda
// (RFC 0002, varios paquetes). Los paquetes son chicos y quedan guardados para usarse sin internet.
const otrosAbiertos = new Map();

async function buscarEnOtros(pregunta, vector) {
  if (!estado.indice.length) {
    try { estado.indice = await (await fetch('./paquetes/index.json')).json(); } catch { return null; }
  }
  let mejor = null;
  for (const info of estado.indice) {
    // Solo paquetes del mismo idioma: no se muestran fichas en otro idioma como respuesta.
    if (info.archivo === estado.archivo || (info.idioma && info.idioma !== estado.paquete.manifiesto.idioma)) continue;
    try {
      if (!otrosAbiertos.has(info.archivo)) otrosAbiertos.set(info.archivo, await Paquete.abrir(await bytesDelPaquete(info.archivo)));
      const otro = otrosAbiertos.get(info.archivo);
      if (otro.modelo !== estado.paquete.modelo) continue;
      const hallazgos = otro.buscar(pregunta, vector, { k: 3 });
      if (hallazgos.length && (!mejor || hallazgos[0].similitud > mejor.hallazgos[0].similitud)) mejor = { info, otro, hallazgos };
    } catch (err) {
      console.warn('no se pudo buscar en', info.archivo, err);
    }
  }
  return mejor;
}

function bloqueFuentes(hallazgos, n, abierto) {
  if (!hallazgos.length) return '';
  const fichas = hallazgos.map((h) => `
    <article class="ficha" id="f-${n}-${h.id}">
      <h3>${escapar(h.titulo)}</h3>
      <p class="cuerpo">${escapar(h.texto.replace(/\*\*/g, ''))}</p>
      <p class="fuente">${escapar(h.id)} · ${h.revisada ? t('revisada') : t('sin-revisar')}</p>
    </article>`).join('');
  return `<details class="fuentes" ${abierto ? 'open' : ''}><summary>${t('de-donde', { n: hallazgos.length, f: hallazgos.length === 1 ? t('ficha') : t('fichas') })}</summary>${fichas}</details>`;
}

let contador = 0;
async function preguntar(pregunta) {
  const n = ++contador;
  $('pregunta').value = '';
  $('pregunta').style.height = 'auto';
  $('enviar').disabled = true;
  $('sugerencias').hidden = true;
  const conv = $('conversacion');
  const burbuja = document.createElement('p');
  burbuja.className = 'burbuja-pregunta';
  burbuja.textContent = pregunta;
  const caja = document.createElement('div');
  caja.className = 'respuesta';
  conv.append(burbuja, caja);
  caja.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const p = estado.paquete;
  const seg = evaluarSeguridad(pregunta, p.seguridad);
  const avisos = seg.mensajes.map((m) =>
    `<p class="mensaje-seguridad ${seg.llamarAlModelo ? '' : 'urgente'}">${escapar(m)}</p>`).join('');
  const pieAviso = seg.aviso ? `<p class="aviso-ia">${escapar(seg.aviso)}</p>` : '';
  // Cuando no escribe la IA (urgencia, sin información o modo búsqueda), el aviso no dice "generada por IA".
  const pieSinIA = seg.aviso
    ? `<p class="aviso-ia">${t('pie-sin-ia')}</p>`
    : '';

  try {
    if (!seg.llamarAlModelo) {
      caja.innerHTML = avisos + pieSinIA;
      return;
    }
    caja.innerHTML = `${avisos}<p class="texto escribiendo">${t('buscando')}</p>`;
    const t0 = performance.now();
    const vector = await estado.buscar(pregunta);
    const hallazgos = p.buscar(pregunta, vector, { k: 3 });
    prueba.busqueda(performance.now() - t0);
    if (!hallazgos.length) {
      const otro = await buscarEnOtros(pregunta, vector);
      if (!otro) {
        caja.innerHTML = `${avisos}<p class="sin-info">${t('sin-info-todos')}</p>${pieSinIA}`;
        return;
      }
      // Las reglas de seguridad del otro paquete también se aplican, sin depender del modelo.
      const segOtro = evaluarSeguridad(pregunta, otro.otro.seguridad);
      const avisosOtro = segOtro.mensajes.map((m) =>
        `<p class="mensaje-seguridad ${segOtro.llamarAlModelo ? '' : 'urgente'}">${escapar(m)}</p>`).join('');
      if (!segOtro.llamarAlModelo) {
        caja.innerHTML = avisos + avisosOtro + pieSinIA;
        return;
      }
      caja.innerHTML = `${avisos}${avisosOtro}<p class="sin-info">${escapar(t('no-esta', { a: p.manifiesto.nombre, b: otro.info.nombre }))}</p>`
        + `${resumenFicha(otro.hallazgos[0], n)}${bloqueFuentes(otro.hallazgos, n, true)}`
        + `<p><button type="button" class="boton-chico" data-pasar="${escapar(otro.info.archivo)}">${escapar(t('pasar', { b: otro.info.nombre }))}</button></p>${pieSinIA}`;
      return;
    }
    const ids = hallazgos.map((h) => h.id);
    if (!estado.modelo) {
      caja.innerHTML = `${avisos}${resumenFicha(hallazgos[0], n)}${bloqueFuentes(hallazgos, n, true)}${pieSinIA}`;
      return;
    }
    // En un teléfono que lee lento, solo las reglas básicas: las alertas de seguridad ya las agrega la app sin la IA.
    const lenta = (prueba.lectura() ?? 99) < 20;
    const reglas = INSTRUCCIONES_BASE[p.manifiesto.idioma] || INSTRUCCIONES_BASE.es;
    const instrucciones = (lenta ? reglas : `${p.prompt || ''}\n\n${reglas}`).trim();
    const texto = caja.querySelector('.texto');
    let roto = false;
    prueba.respondiendo();
    // Fichas cortas para la IA: cada parte de la ficha recortada y sin la línea de fuente (la cita va por el id).
    // En el Moto G77 la IA lee el pedido a unos 7 tokens/s: con 2 fichas completas tardaba ~165 s en empezar.
    // Si este teléfono ya midió una lectura lenta (< 20 tokens/s), va 1 sola ficha. Abajo se siguen mostrando
    // las 3 fichas completas con su fuente.
    const paraIA = hallazgos.slice(0, lenta ? 1 : 2).map((h) => ({ ...h, fuente: h.titulo, texto: fichaCorta(h.texto) }));
    const { uso } = await llm.responder(instrucciones, p.armarPedido(pregunta, paraIA), (parcial) => {
      if (textoRoto(parcial)) { roto = true; return false; }
      texto.innerHTML = citasConEnlaces(parcial, ids, n);
    });
    // Si la IA dice que no tiene información pero la búsqueda sí encontró fichas, no se le cree: se muestra la ficha.
    // Las IA chicas (1B) a veces copian esa frase de las instrucciones aunque la ficha esté en el pedido.
    const nego = !roto && hallazgos.length > 0 && /no tengo informaci[oó]n|have no information|no information about/i.test(texto.textContent || '');
    prueba.respuesta(uso, roto, nego);
    if (nego) {
      caja.innerHTML = `${avisos}<p class="error">${t('nego')}</p>${resumenFicha(hallazgos[0], n)}${bloqueFuentes(hallazgos, n, true)}${pieSinIA}`;
      return;
    }
    if (roto) {
      // La IA escribió texto ilegible: se descarta y se muestran las fichas, como en el modo búsqueda.
      caja.innerHTML = `${avisos}<p class="error">${t('roto')}</p>${resumenFicha(hallazgos[0], n)}${bloqueFuentes(hallazgos, n, true)}${pieSinIA}`;
      return;
    }
    texto.classList.remove('escribiendo');
    caja.insertAdjacentHTML('beforeend', bloqueFuentes(hallazgos, n, false) + pieAviso);
  } catch (err) {
    console.error(err);
    caja.innerHTML = `${avisos}<p class="error">${escapar(t('problema', { e: err.message }))}</p>`;
  } finally {
    $('enviar').disabled = false;
  }
}

// ---------- Contar cómo anduvo en este teléfono ----------
const REPO = 'https://github.com/figueand/OKP';
$('medir-velocidad').addEventListener('click', async () => {
  const b = $('medir-velocidad');
  b.disabled = true;
  $('copiado').textContent = t('midiendo');
  prueba.respondiendo();
  try {
    prueba.estandar(await llm.pruebaEstandar());
    $('copiado').textContent = t('medido');
  } catch (err) {
    prueba.respuesta(null, false);
    $('copiado').textContent = t('no-medir', { e: err.message });
  } finally {
    b.disabled = false;
  }
  $('abrir-resultado').click();
});
$('abrir-resultado').addEventListener('click', async () => {
  const texto = await prueba.informe();
  $('texto-resultado').value = texto;
  $('issue-resultado').href = `${REPO}/issues/new?template=resultado-telefono.md&labels=resultado-telefono`
    + `&title=${encodeURIComponent('Resultado: ' + (texto.match(/Phone: ([^(\n].*)/)?.[1] || t('mi-telefono')))}`
    + `&body=${encodeURIComponent('```\n' + texto + '\n```')}`;
  $('medir-velocidad').hidden = !estado.modelo;
  $('enviar-resultado').disabled = false;
  if (!$('dialogo-resultado').open) { $('copiado').textContent = ''; $('dialogo-resultado').showModal(); }
});
async function copiarResultado() {
  try {
    await navigator.clipboard.writeText($('texto-resultado').value);
  } catch {
    $('texto-resultado').select();
    document.execCommand('copy');
  }
}
$('enviar-resultado').addEventListener('click', async () => {
  const b = $('enviar-resultado');
  b.disabled = true;
  $('copiado').textContent = t('enviando');
  try {
    await prueba.enviar($('texto-resultado').value, idioma);
    $('copiado').textContent = t('enviado');
  } catch (err) {
    b.disabled = false;
    $('copiado').textContent = t('no-enviado', { e: err.message });
  }
});
$('copiar-resultado').addEventListener('click', async () => {
  await copiarResultado();
  $('copiado').textContent = t('copiado');
});
// Copia y deja que el enlace abra el hilo de resultados (Discussions #18) en otra pestaña.
$('hilo-resultado').addEventListener('click', () => {
  copiarResultado();
  $('copiado').textContent = t('copiado-hilo');
});
$('cerrar-resultado').addEventListener('click', () => $('dialogo-resultado').close());

// ---------- Inicio ----------
aplicarIdioma();
$('cambiar-idioma').addEventListener('click', async () => {
  cambiarIdioma();
  mostrarConexion();
  if (!$('pantalla-preparar').hidden) await armarPreparar();
  else if (estado.paquete) abrirChat();
});
mostrarConexion();
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch((e) => console.warn('service worker', e));
}
// Al abrir, solo arranca sola en modo búsqueda. Cargar la IA usa mucha memoria y puede trabar el teléfono
// (pasó en un Android el 30 de noviembre de 2026): con IA, la persona tiene que tocar el botón.
const guardada = leerConfig();
if (guardada?.paquete && guardada.modelo && guardada.modelo !== 'ninguno') {
  armarPreparar().then(() => {
    mostrar('preparar');
    $('aviso-memoria').hidden = false;
  });
} else if (guardada?.paquete) {
  mostrar('preparar');
  $('preparar').disabled = true;
  progreso(0, t('abriendo'));
  preparar({ automatico: true });
} else {
  armarPreparar().then(() => mostrar('preparar'));
}
