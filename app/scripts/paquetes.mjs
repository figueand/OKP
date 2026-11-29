// Construye los paquetes de ../paquetes con la herramienta de referencia y arma el índice para la app.
//   node scripts/paquetes.mjs           -> public/paquetes/ (modelo de la norma, para publicar)
//   node scripts/paquetes.mjs --prueba  -> test/tmp/ (modelo de prueba, sin descargas)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { unzipSync, strFromU8 } from 'fflate';

const raiz = path.resolve(import.meta.dirname, '..', '..');
const prueba = process.argv.includes('--prueba');
const salida = path.resolve(import.meta.dirname, '..', prueba ? 'test/tmp' : 'public/paquetes');
fs.rmSync(salida, { recursive: true, force: true });
fs.mkdirSync(salida, { recursive: true });

const py = process.env.PYTHON || 'python3';
const env = { ...process.env, PYTHONPATH: path.join(raiz, 'herramientas') };
const indice = [];
for (const nombre of fs.readdirSync(path.join(raiz, 'paquetes')).sort()) {
  const carpeta = path.join(raiz, 'paquetes', nombre);
  if (!fs.statSync(carpeta).isDirectory()) continue;
  const args = ['-m', 'okp', 'construir', carpeta, '--salida', salida, ...(prueba ? ['--modelo', 'okp-prueba-hash'] : [])];
  execFileSync(py, args, { env, stdio: ['ignore', 'inherit', 'inherit'] });
}
for (const archivo of fs.readdirSync(salida).filter((f) => f.endsWith('.okp')).sort()) {
  const bytes = fs.readFileSync(path.join(salida, archivo));
  const m = JSON.parse(strFromU8(unzipSync(new Uint8Array(bytes), { filter: (f) => f.name === 'manifest.json' })['manifest.json']));
  indice.push({
    archivo, id: m.id, nombre: m.nombre, descripcion: m.descripcion, version: m.version, idioma: m.idioma,
    sensible: m.sensible, fichas: m.fichas, fichas_revisadas: m.fichas_revisadas, bytes: bytes.length,
  });
}
fs.writeFileSync(path.join(salida, 'index.json'), JSON.stringify(indice, null, 2) + '\n');
console.log(`${indice.length} paquetes en ${path.relative(process.cwd(), salida)}`);
