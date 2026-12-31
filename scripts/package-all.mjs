/**
 * Build the package for every browser store into packages/.
 *
 *   npm run packages
 *
 * One codebase, one build per store. What differs:
 *   - the manifest: Firefox runs an event page where the others run a service
 *     worker, and needs an add-on ID;
 *   - the browser name compiled in, which decides whether the review link has
 *     a listing to point at;
 *   - Opera's code is left unminified, because its reviewers require that.
 */

import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BUILT = join(ROOT, '.output');
const OUT = join(ROOT, 'packages');
const { name, version } = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));

// Firefox last: its run is the one that also writes the source archive.
const TARGETS = ['chrome', 'edge', 'opera', 'safari', 'firefox'];

mkdirSync(OUT, { recursive: true });
// Only this project's own packages, so anything else kept here survives.
for (const file of readdirSync(OUT)) {
  if (file.startsWith(`${name}-`) && file.endsWith('.zip')) rmSync(join(OUT, file));
}

for (const target of TARGETS) {
  execFileSync('npx', ['wxt', 'zip', '-b', target], { cwd: ROOT, stdio: 'ignore', shell: true });
  copyFileSync(
    join(BUILT, `${name}-${version}-${target}.zip`),
    join(OUT, `${name}-${version}-${target}.zip`),
  );
}
copyFileSync(
  join(BUILT, `${name}-${version}-sources.zip`),
  join(OUT, `${name}-${version}-firefox-sources.zip`),
);

for (const file of readdirSync(OUT)) {
  console.log(`${file.padEnd(48)} ${(statSync(join(OUT, file)).size / 1024).toFixed(1)} KB`);
}
