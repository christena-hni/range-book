// Copies the web app (the repo root) into native/www so Capacitor can bundle it.
import { cpSync, rmSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..', '..'), out = resolve(here, '..', 'www');
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
for (const p of ['index.html', 'manifest.webmanifest', 'css', 'js', 'vendor', 'icons', 'fonts']) cpSync(resolve(root, p), resolve(out, p), { recursive: true });
console.log('Copied web app to', out);
