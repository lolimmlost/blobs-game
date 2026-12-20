// Builds the offline web bundle that Capacitor ships (webDir = www/).
// Copies the game source from backend/ and vendors p5 + p5.sound from
// node_modules so nothing is fetched from a CDN at runtime.
import { cpSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'backend');
const out = join(root, 'www');
const p5Dir = join(root, 'node_modules', 'p5');

if (!existsSync(p5Dir)) {
  console.error('node_modules/p5 not found: run `npm ci` first.');
  process.exit(1);
}

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'vendor'), { recursive: true });

for (const f of ['index.html', 'style.css', 'sketch.js', 'blob.js', 'haptics.js']) {
  cpSync(join(src, f), join(out, f));
}

// Minified builds keep their /*! ... */ version headers; ship the license too.
cpSync(join(p5Dir, 'lib', 'p5.min.js'), join(out, 'vendor', 'p5.min.js'));
cpSync(join(p5Dir, 'lib', 'addons', 'p5.sound.min.js'), join(out, 'vendor', 'p5.sound.min.js'));
cpSync(join(p5Dir, 'license.txt'), join(out, 'vendor', 'p5-LICENSE.txt'));

console.log('Built www/ (p5 vendored, no CDN).');
