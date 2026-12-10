// Copies the Angular build (web/dist/web/browser) into desktop/web, which is what gets packaged.
import { cpSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const source = join(root, '..', 'web', 'dist', 'web', 'browser');
const target = join(root, 'web');

if (!existsSync(join(source, 'index.html'))) {
  console.error(`No se encontró la compilación web en ${source}. Ejecuta "npm run build:web" primero.`);
  process.exit(1);
}

rmSync(target, { recursive: true, force: true });
cpSync(source, target, { recursive: true });
console.log(`Web copiada a ${target}`);
