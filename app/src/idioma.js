// Textos de la app en español e inglés. Los paquetes y las respuestas siguen en el idioma del paquete (hoy, español).
const CLAVE = 'okp-idioma';

const T = {
  es: {
    'marca-sub': 'IA sin internet',
    'sin-red': 'Sin internet ✓', 'con-red': 'Con internet',
    titulo: 'Una IA que funciona en tu celular, <em>sin internet</em>, y te dice de dónde sale cada respuesta.',
    bajada: 'Se descarga una sola vez. Después podés activar el modo avión y seguir preguntando. Tus preguntas no salen del teléfono.',
    'nota-idioma': '',
    'paso-tema': 'Elegí un tema',
    'abrir-archivo': 'o abrí un archivo <code>.okp</code> que tengas',
    'paso-ia': 'Elegí la IA',
    'aviso-memoria': 'La IA usa mucha memoria. Antes de tocar el botón, cerrá las otras apps. Si el teléfono se traba, elegí «Solo búsqueda».',
    'prep-titulo': 'Antes de probar la IA (sirve para que el resultado se pueda comparar)',
    'prep-nota': 'Una página web no puede liberar la memoria del teléfono: eso lo hacés vos. Lo mejor es reiniciar el teléfono y abrir solo el navegador.',
    'prep-reinicio': 'Reinicié el teléfono',
    'prep-apps': 'Cerré las otras apps (y las pestañas del navegador)',
    'prep-ahorro': 'Apagué el ahorro de batería',
    'liberar': 'Borrar las IA descargadas que no uso',
    preparar: 'Descargar y preparar',
    cambiar: 'Cambiar',
    borrador: 'Paquete en <strong>borrador</strong>: todavía no lo revisó una persona con experiencia en el tema. Usalo con criterio.',
    'tu-pregunta': 'Tu pregunta', 'placeholder': 'Escribí tu pregunta…', preguntar: 'Preguntar',
    'res-titulo': '¿Cómo anduvo en tu teléfono?',
    'res-texto': 'Nos ayuda a saber en qué teléfonos funciona la IA sin internet. Este texto tiene el modelo de tu teléfono, el navegador y los tiempos. <strong>No tiene tus preguntas ni nada personal.</strong> Solo se envía si tocás «Enviar». Los resultados son públicos y abiertos para la investigación. Mandalo solo si tenés 18 años o más.',
    'res-ayuda': 'Si el teléfono no muestra su modelo, escribilo en la línea «Teléfono». Si se trabó, contalo en «Comentario».',
    medir: 'Medir la velocidad con la prueba estándar',
    'enviar-res': 'Enviar (sin cuenta)', enviando: 'Enviando…', 'enviado': '¡Gracias! Tu resultado llegó. Ya cuenta para la investigación.', 'no-enviado': 'No se pudo enviar ({e}). Probá de nuevo con internet, o copialo y pegalo en el hilo.',
    hilo: 'Copiar y abrir el hilo', 'solo-copiar': 'Solo copiar', issue: 'Abrir como issue', cerrar: 'Cerrar',
    'hilo-nota': '«Enviar» no pide cuenta ni datos tuyos. Si preferís, «Copiar y abrir el hilo» lo deja en GitHub (necesitás cuenta).',
    contar: 'Contar cómo anduvo en mi teléfono',
    pie: '<a href="https://github.com/figueand/OKP">Proyecto libre OKP</a> · código Apache 2.0 · paquetes CC BY-SA 4.0',
    // Textos que arma main.js
    fichas: 'fichas', ficha: 'ficha',
    'sin-indice': 'No se pudo leer la lista de paquetes. Abrí un archivo .okp.',
    'sin-webgpu': 'Este navegador no tiene WebGPU, que hace falta para la IA que redacta. Podés usar el modo búsqueda, o probar con Chrome actualizado en Android o en la computadora.',
    'solo-busqueda': 'Solo búsqueda',
    'solo-busqueda-det': 'Sin IA que redacte: muestra las fichas que responden tu pregunta · unos 120 MB',
    descargado: 'descargado',
    'archivo-propio': 'Archivo propio', 'archivo-invalido': 'Ese archivo no es un paquete OKP válido: {e}',
    'elegi-tema': 'Elegí un tema.',
    'pantalla-ok': 'La pantalla queda prendida mientras descarga. No cambies de app hasta que termine.',
    'pantalla-no': 'Dejá la pantalla prendida y no cambies de app hasta que termine: si no, la descarga se puede pausar.',
    paso1: 'Paso 1 de 3 · Abriendo el paquete…', paso2: 'Paso 2 de 3 · Preparando el buscador…',
    paso2b: 'Paso 2 de 3 · Descargando el buscador ({a} de {b})…', paso3: 'Paso 3 de 3 · Preparando la IA…',
    paso3b: 'Paso 3 de 3 · {t}', parte: 'Descargando la IA, parte $1 de $2',
    'ia-no-arranco': 'La IA no pudo arrancar en este teléfono ({e}). Seguís en modo búsqueda.',
    listo: 'Listo. Ya podés usarlo sin internet.', 'no-preparar': 'No se pudo preparar: {e}',
    abriendo: 'Abriendo lo que ya descargaste…',
    espacio: 'Espacio disponible para la app: unos {n} GB.', borrando: 'Borrando…',
    borradas: 'Borré {n} IA que no usás. ', 'no-borradas': 'No había otras IA descargadas. ',
    'ia-en-tel': 'IA: {m} · en tu teléfono', 'modo-busqueda': 'Modo búsqueda (sin IA que redacte)',
    revisada: 'revisada', 'sin-revisar': 'sin revisar', 'de-donde': 'De dónde sale ({n} {f})',
    buscando: 'Buscando en las fichas…',
    'sin-info-todos': 'No tengo información sobre eso en ninguno de los paquetes.',
    'no-esta': 'No está en «{a}», pero sí en «{b}»:', pasar: 'Pasar a «{b}»',
    'pie-sin-ia': 'Este texto sale tal cual de las fichas del paquete; ninguna IA lo redactó. Es orientativo y no reemplaza a un profesional.',
    'nego': 'La IA de este teléfono dijo que no tenía información, pero el paquete sí tiene fichas sobre tu pregunta. Te muestro la más cercana, tal cual está en el paquete.',
    'roto': 'La IA de este teléfono escribió una respuesta ilegible y la corté. Estas son las fichas que encontró. Si vuelve a pasar, tocá «Cambiar» y elegí otra IA o el modo búsqueda.',
    problema: 'Hubo un problema: {e}',
    midiendo: 'Midiendo… puede tardar hasta un minuto.', medido: 'Listo: la velocidad quedó en el texto.',
    'no-medir': 'No se pudo medir: {e}', copiado: 'Copiado. Pegalo en Reddit o en GitHub.',
    'copiado-hilo': 'Copiado. En el hilo, tocá «Write a reply» o «Comment» y pegá el texto.',
    'mi-telefono': 'mi teléfono', 'etiqueta-borrador': 'borrador', 'idioma-es': 'en español', 'idioma-en': 'en inglés',
    'det-liviano': 'para la mayoría de los celulares', 'det-compatible': 'versión compatible con tu teléfono',
    'det-mejor': 'celulares de 6 GB o más', unos: 'unos',
  },
  en: {
    'marca-sub': 'offline AI',
    'sin-red': 'Offline ✓', 'con-red': 'Online',
    titulo: 'An AI that runs on your phone, <em>with no internet</em>, and tells you where every answer comes from.',
    bajada: 'It downloads once. Then you can switch on airplane mode and keep asking. Your questions never leave the phone.',
    'nota-idioma': 'Some knowledge packs are only in Spanish so far; English packs are listed first. Ask in the language of the pack you pick.',
    'paso-tema': 'Pick a topic',
    'abrir-archivo': 'or open an <code>.okp</code> file you have',
    'paso-ia': 'Pick the AI',
    'aviso-memoria': 'The AI needs a lot of memory. Before tapping the button, close other apps. If the phone freezes, choose “Search only”.',
    'prep-titulo': 'Before trying the AI (so results can be compared)',
    'prep-nota': 'A web page cannot free your phone’s memory: you do that. Best: restart the phone and open only the browser.',
    'prep-reinicio': 'I restarted the phone',
    'prep-apps': 'I closed other apps (and browser tabs)',
    'prep-ahorro': 'I turned off battery saver',
    'liberar': 'Delete downloaded AIs I don’t use',
    preparar: 'Download and set up',
    cambiar: 'Change',
    borrador: '<strong>Draft</strong> pack: not yet reviewed by an expert in the field. Use with judgement.',
    'tu-pregunta': 'Your question', 'placeholder': 'Type your question…', preguntar: 'Ask',
    'res-titulo': 'How did it go on your phone?',
    'res-texto': 'Helps us learn which phones can run offline AI. This text has your phone model, browser and timings. <strong>No questions, nothing personal.</strong> It is only sent if you tap “Send”. Results are public and open for research. Send it only if you are 18 or older.',
    'res-ayuda': 'If your phone model is missing, type it on the “Phone” line. If it froze, say so under “Comment”.',
    medir: 'Measure speed with the standard test',
    'enviar-res': 'Send (no account)', enviando: 'Sending…', 'enviado': 'Thank you! Your result arrived and now counts for the research.', 'no-enviado': 'Could not send ({e}). Try again with internet, or copy and paste it in the thread.',
    hilo: 'Copy and open the thread', 'solo-copiar': 'Copy only', issue: 'Open as issue', cerrar: 'Close',
    'hilo-nota': '“Send” needs no account and no personal data. If you prefer, “Copy and open the thread” posts it on GitHub (account needed).',
    contar: 'Tell how it went on my phone',
    pie: '<a href="https://github.com/figueand/OKP">OKP open project</a> · code Apache 2.0 · packs CC BY-SA 4.0',
    fichas: 'cards', ficha: 'card',
    'sin-indice': 'Could not read the pack list. Open an .okp file.',
    'sin-webgpu': 'This browser has no WebGPU, which the writing AI needs. You can use search mode, or try an up-to-date Chrome on Android or a computer.',
    'solo-busqueda': 'Search only',
    'solo-busqueda-det': 'No writing AI: shows the cards that answer your question · about 120 MB',
    descargado: 'downloaded',
    'archivo-propio': 'Your file', 'archivo-invalido': 'That file is not a valid OKP pack: {e}',
    'elegi-tema': 'Pick a topic.',
    'pantalla-ok': 'The screen stays on while downloading. Don’t switch apps until it finishes.',
    'pantalla-no': 'Keep the screen on and don’t switch apps until it finishes, or the download may pause.',
    paso1: 'Step 1 of 3 · Opening the pack…', paso2: 'Step 2 of 3 · Setting up search…',
    paso2b: 'Step 2 of 3 · Downloading search ({a} of {b})…', paso3: 'Step 3 of 3 · Setting up the AI…',
    paso3b: 'Step 3 of 3 · {t}', parte: 'Downloading the AI, part $1 of $2',
    'ia-no-arranco': 'The AI could not start on this phone ({e}). You are in search mode.',
    listo: 'Done. You can use it offline now.', 'no-preparar': 'Could not set up: {e}',
    abriendo: 'Opening what you already downloaded…',
    espacio: 'Storage available to the app: about {n} GB.', borrando: 'Deleting…',
    borradas: 'Deleted {n} unused AI. ', 'no-borradas': 'No other AI was downloaded. ',
    'ia-en-tel': 'AI: {m} · on your phone', 'modo-busqueda': 'Search mode (no writing AI)',
    revisada: 'reviewed', 'sin-revisar': 'not reviewed', 'de-donde': 'Sources ({n} {f})',
    buscando: 'Searching the cards…',
    'sin-info-todos': 'There is no information about that in any pack.',
    'no-esta': 'Not in “{a}”, but found in “{b}”:', pasar: 'Switch to “{b}”',
    'pie-sin-ia': 'This text comes verbatim from the pack’s cards; no AI wrote it. It is guidance and does not replace a professional.',
    'nego': 'This phone’s AI said it had no information, but the pack does have cards on your question. Here is the closest one, verbatim.',
    'roto': 'This phone’s AI wrote unreadable text and I cut it. These are the cards it found. If it happens again, tap “Change” and pick another AI or search mode.',
    problema: 'Something went wrong: {e}',
    midiendo: 'Measuring… may take up to a minute.', medido: 'Done: the speed is now in the text.',
    'no-medir': 'Could not measure: {e}', copiado: 'Copied. Paste it on Reddit or GitHub.',
    'copiado-hilo': 'Copied. In the thread, tap “Write a reply” or “Comment” and paste.',
    'mi-telefono': 'my phone', 'etiqueta-borrador': 'draft', 'idioma-es': 'in Spanish', 'idioma-en': 'in English',
    'det-liviano': 'for most phones', 'det-compatible': 'version compatible with your phone',
    'det-mejor': 'phones with 6 GB or more', unos: 'about',
  },
};

export let idioma = (() => {
  try { const g = localStorage.getItem(CLAVE); if (g === 'es' || g === 'en') return g; } catch { /* sin almacenamiento */ }
  return (navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en';
})();

/** Texto en el idioma actual. `{x}` se reemplaza con vars.x. */
export function t(clave, vars = {}) {
  const s = T[idioma][clave] ?? T.es[clave] ?? clave;
  return s.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : `{${k}}`));
}

/** Aplica los textos fijos de la página: data-t (contenido), data-t-ph (placeholder), data-t-aria (aria-label). */
export function aplicar() {
  document.documentElement.lang = idioma;
  for (const el of document.querySelectorAll('[data-t]')) el.innerHTML = t(el.dataset.t);
  for (const el of document.querySelectorAll('[data-t-ph]')) el.placeholder = t(el.dataset.tPh);
  for (const el of document.querySelectorAll('[data-t-aria]')) el.setAttribute('aria-label', t(el.dataset.tAria));
  const n = document.getElementById('nota-idioma');
  if (n) n.hidden = !t('nota-idioma');
  const b = document.getElementById('cambiar-idioma');
  if (b) { b.textContent = idioma === 'es' ? 'EN' : 'ES'; b.setAttribute('aria-label', idioma === 'es' ? 'English' : 'Español'); }
}

export function cambiar() {
  idioma = idioma === 'es' ? 'en' : 'es';
  try { localStorage.setItem(CLAVE, idioma); } catch { /* sin almacenamiento */ }
  aplicar();
}
