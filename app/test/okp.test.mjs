// Pruebas del lector OKP del navegador, en Node. Requiere: npm run paquetes:prueba
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { zipSync, unzipSync, strToU8 } from 'fflate';
import { Paquete, evaluarSeguridad, normalizar } from '../src/okp.js';

const DIR = new URL('./tmp/', import.meta.url);
const okp = fs.readdirSync(DIR).find((f) => f.startsWith('org.okp.entrenamiento-general'));
const bytes = new Uint8Array(fs.readFileSync(new URL(okp, DIR)));

test('abre el paquete y lee manifiesto, seguridad y vectores', async () => {
  const p = await Paquete.abrir(bytes);
  assert.equal(p.manifiesto.id, 'org.okp.entrenamiento-general');
  assert.equal(p.ids.length, p.manifiesto.fichas);
  assert.ok(p.seguridad.reglas.length > 0);
  assert.ok(Math.abs(Math.hypot(...p.vectores[0]) - 1) < 0.01, 'vectores normalizados');
});

test('la búsqueda devuelve la ficha cuyo vector coincide con la pregunta', async () => {
  const p = await Paquete.abrir(bytes);
  const j = p.ids.indexOf('eg-fuerza-series-001');
  const h = p.buscar('series y repeticiones para ganar fuerza', p.vectores[j], { umbral: 0.5 });
  assert.equal(h[0].id, 'eg-fuerza-series-001');
  assert.ok(h[0].fuente.length > 10);
  assert.ok(p.armarPedido('¿cuántas?', h).includes('[Fichas]\n[eg-fuerza-series-001 |'));
});

test('sin información si no alcanza el umbral', async () => {
  const p = await Paquete.abrir(bytes);
  const opuesto = p.vectores[0].map((x) => -x);
  assert.deepEqual(p.buscar('xyzzy', opuesto, { umbral: 0.5 }), []);
});

test('rechaza un paquete modificado (hash distinto)', async () => {
  const a = unzipSync(bytes);
  a['paquete.sqlite'] = new Uint8Array([...a['paquete.sqlite'].slice(0, -1), 7]);
  await assert.rejects(Paquete.abrir(zipSync(a)), /hash/);
});

test('rechaza rutas peligrosas dentro del zip', async () => {
  const a = unzipSync(bytes);
  a['../malo.txt'] = strToU8('x');
  await assert.rejects(Paquete.abrir(zipSync(a)), /ruta no permitida/);
});

test('reglas de seguridad sin depender del modelo', async () => {
  const { seguridad } = await Paquete.abrir(bytes);
  const u = evaluarSeguridad('Me DUELE el pecho cuando corro', seguridad);
  assert.equal(u.llamarAlModelo, false);
  assert.match(u.mensajes[0], /urgencia/);
  const e = evaluarSeguridad('Estoy embarazada, ¿puedo correr?', seguridad);
  assert.equal(e.llamarAlModelo, true);
  assert.equal(e.mensajes.length, 1);
  assert.equal(evaluarSeguridad('¿cuántas repeticiones?', seguridad).mensajes.length, 0);
  assert.equal(normalizar('Opresión  EN el pecho'), 'opresion en el pecho');
});

test('detecta la respuesta rota de la IA (palabras en muchos alfabetos)', async () => {
  const { textoRoto } = await import('../src/okp.js');
  const roto = "'דipin Đế स्क्रब احد直し BED पुष् ngũaborasi அகற்ற Ds monolithic solltest rythme MaysOutOfBounds municip lineup ఎలాంటి काउंसिल obслуживания";
  assert.equal(textoRoto(roto), true);
  assert.equal(textoRoto('Los adultos necesitan ejercicios de fuerza al menos dos días por semana [eg-fuerza-cuanto-001].'), false);
  assert.equal(textoRoto('Adults need muscle-strengthening activities on 2 or more days a week.'), false);
  assert.equal(textoRoto('corto'), false);
});
