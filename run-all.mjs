// Execute each bundler's ESM output with `node` and report whether it runs or
// throws `ReferenceError: __dirname is not defined in ES module scope`.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';

const OUT = 'outputs';

// Display name -> output directory
const targets = [
  ['rolldown', 'rolldown'],
  ['esbuild', 'esbuild'],
  ['rollup', 'rollup'],
  ['webpack', 'webpack'],
  ['bun', 'bun'],
];

function entryFile(dir) {
  const full = path.join(OUT, dir);
  if (!existsSync(full)) return null;
  const files = readdirSync(full).filter((f) => /\.(mjs|js)$/.test(f));
  if (files.includes('index.mjs')) return path.join(full, 'index.mjs');
  if (files.includes('index.js')) return path.join(full, 'index.js');
  return files.length ? path.join(full, files[0]) : null;
}

const rows = [];
for (const [name, dir] of targets) {
  const file = entryFile(dir);
  if (!file) {
    rows.push([name, 'NO OUTPUT', '']);
    continue;
  }
  const r = spawnSync('node', [file], { encoding: 'utf8' });
  const ok = r.status === 0;
  const out = (r.stdout || '').trim();
  const err = (r.stderr || '').trim();
  const first = (ok ? out : err).split('\n')[0] || '';
  rows.push([name, ok ? 'OK' : 'THROW', first]);
  console.log(`\n=== ${name}  (${file}) ===`);
  console.log(ok ? out : err);
}

console.log('\n\n================ SUMMARY ================');
const w = Math.max(...rows.map((r) => r[0].length));
for (const [name, status, first] of rows) {
  console.log(`${name.padEnd(w)}  ${status.padEnd(9)}  ${first}`);
}
