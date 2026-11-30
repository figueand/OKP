import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

// Versión de la app (commit) para el registro de pruebas en teléfonos.
let version = 'local';
try { version = execSync('git rev-parse --short HEAD').toString().trim(); } catch { /* sin git */ }

// Copia el motor ONNX (wasm) a la app para no depender de un CDN sin internet.
function motorOnnxLocal() {
  const origen = path.resolve('node_modules/onnxruntime-web/dist');
  const archivos = fs.readdirSync(origen).filter((f) => /^ort-wasm-simd-threaded(\.asyncify)?\.(mjs|wasm)$/.test(f));
  return {
    name: 'motor-onnx-local',
    configureServer(server) {
      server.middlewares.use('/ort/', (req, res, next) => {
        const f = path.join(origen, path.basename(req.url.split('?')[0]));
        if (!archivos.includes(path.basename(f))) return next();
        res.setHeader('Content-Type', f.endsWith('.wasm') ? 'application/wasm' : 'text/javascript');
        fs.createReadStream(f).pipe(res);
      });
    },
    generateBundle() {
      for (const f of archivos) this.emitFile({ type: 'asset', fileName: `ort/${f}`, source: fs.readFileSync(path.join(origen, f)) });
    },
  };
}

export default defineConfig({
  base: './',
  define: { __VERSION_APP__: JSON.stringify(version) },
  plugins: [motorOnnxLocal()],
  optimizeDeps: { exclude: ['@sqlite.org/sqlite-wasm'] },
  worker: { format: 'es' },
  build: { manifest: 'archivos.json', target: 'es2022', chunkSizeWarningLimit: 8000 },
});
