// Prueba de punta a punta en un teléfono simulado (Pixel 7), con y sin internet.
// Uso: npm run build && npx vite preview --port 4317 &
//      PW=<ruta a playwright> CHROME=<chrome> node test/telefono.e2e.mjs http://127.0.0.1:4317/ <carpeta> [ninguno|gemma3-1b-it-q4f16_1-MLC]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium, devices } = require(process.env.PW);
const [url, out, modelo = 'ninguno'] = process.argv.slice(2);
const ctx = await chromium.launchPersistentContext(out + '/perfil', {
  ...devices['Pixel 7'], executablePath: process.env.CHROME, headless: true,
  args: ['--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-angle=swiftshader', '--use-webgpu-adapter=swiftshader', '--ignore-gpu-blocklist'],
});
const page = ctx.pages()[0] || await ctx.newPage();
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('[consola]', m.type(), m.text().slice(0, 200)); });
page.on('pageerror', (e) => console.log('[error de página]', e.message));
const t0 = Date.now(); const seg = () => ((Date.now() - t0) / 1000).toFixed(0) + 's';
await page.goto(url);
await page.waitForSelector('#pantalla-preparar:not([hidden]), #pantalla-chat:not([hidden])', { timeout: 60000 });
console.log(seg(), 'webgpu:', await page.evaluate(async () => !!(navigator.gpu && await navigator.gpu.requestAdapter())));
if (await page.isVisible('#pantalla-preparar')) {
  await page.waitForSelector('#lista-modelos input');
  await page.screenshot({ path: out + '/1-preparar.png', fullPage: true });
  await page.check(`input[name=modelo][value="${modelo}"]`);
  await page.click('#preparar');
}
await page.waitForSelector('#pantalla-chat:not([hidden])', { timeout: 30 * 60000 });
console.log(seg(), 'chat listo:', await page.textContent('#modelo-actual'));
await page.screenshot({ path: out + '/2-chat.png' });
async function pregunta(q, archivo) {
  const n = await page.locator('.respuesta').count();
  await page.fill('#pregunta', q); await page.click('#enviar');
  await page.waitForFunction((n) => { const r = document.querySelectorAll('.respuesta')[n]; return r && !r.querySelector('.escribiendo') && r.textContent.length > 20; }, n, { timeout: 15 * 60000 });
  const r = page.locator('.respuesta').nth(n);
  console.log(seg(), '\n  P:', q, '\n  R:', (await r.innerText()).replace(/\s+/g, ' ').slice(0, 600));
  await r.scrollIntoViewIfNeeded(); await page.screenshot({ path: out + '/' + archivo });
}
await pregunta('Nunca hice ejercicio, ¿cómo empiezo?', '3-respuesta.png');
await pregunta('Me duele el pecho cuando corro', '4-urgencia.png');
await pregunta('¿Cuál es la capital de Francia?', '5-sin-info.png');
// Modo avión: recargar sin red y volver a preguntar
await ctx.setOffline(true);
await page.reload();
await page.waitForSelector('#pantalla-chat:not([hidden])', { timeout: 10 * 60000 });
console.log(seg(), 'SIN RED: chat listo, insignia =', await page.textContent('#conexion'));
await pregunta('¿Cuántas repeticiones hago para ganar fuerza?', '6-sin-internet.png');
await ctx.close();
