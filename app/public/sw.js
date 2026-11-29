// Service worker de OKP: guarda la app para que funcione sin internet.
// Los modelos (buscador e IA) los guardan sus propias bibliotecas en el almacenamiento del navegador.
const VERSION = 'okp-app-v2';
const BASE = new URL('./', self.location).href;

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    const urls = ['./', './index.html', './manifest.webmanifest', './icono.svg', './icono-192.png', './icono-512.png', './paquetes/index.json'];
    try {
      const manifiesto = await (await fetch('./archivos.json', { cache: 'no-store' })).json();
      for (const e of Object.values(manifiesto)) {
        urls.push(`./${e.file}`, ...(e.css || []).map((c) => `./${c}`), ...(e.assets || []).map((a) => `./${a}`));
      }
      const indice = await (await fetch('./paquetes/index.json', { cache: 'no-store' })).json();
      urls.push(...indice.map((p) => `./paquetes/${p.archivo}`));
      urls.push('./ort/ort-wasm-simd-threaded.asyncify.mjs', './ort/ort-wasm-simd-threaded.asyncify.wasm',
        './ort/ort-wasm-simd-threaded.mjs', './ort/ort-wasm-simd-threaded.wasm');
    } catch (err) {
      console.warn('[sw] sin manifiesto de compilación (modo desarrollo)', err);
    }
    // El wasm de ONNX que Vite copia en assets/ no se usa (la app usa ./ort/): no se guarda dos veces.
    await cache.addAll([...new Set(urls)].filter((u) => !/assets\/ort-wasm/.test(u)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('okp-app-') && k !== VERSION) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || !request.url.startsWith(BASE)) return;
  const url = new URL(request.url);
  const cambiante = request.mode === 'navigate' || url.pathname.endsWith('/paquetes/index.json') || url.pathname.endsWith('.okp');
  e.respondWith(cambiante ? redPrimero(request) : cachePrimero(request));
});

async function cachePrimero(request) {
  const guardada = await caches.match(request, { ignoreSearch: true, ignoreVary: true });
  if (guardada) return guardada;
  const r = await fetch(request);
  if (r.ok) (await caches.open(VERSION)).put(request, r.clone());
  return r;
}

async function redPrimero(request) {
  try {
    const r = await fetch(request);
    if (r.ok) (await caches.open(VERSION)).put(request, r.clone());
    return r;
  } catch {
    return (await caches.match(request, { ignoreSearch: true, ignoreVary: true })) || (await caches.match('./index.html', { ignoreVary: true })) || Response.error();
  }
}
