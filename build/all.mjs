// Run every bundler with its DEFAULT config (no fix-plugins).
import { spawnSync } from 'node:child_process';

const steps = [
  ['rolldown', 'node', ['build/rolldown.mjs']],
  ['esbuild', 'node', ['build/esbuild.mjs']],
  ['rollup', 'node', ['build/rollup.mjs']],
  ['webpack', 'node', ['build/webpack.mjs']],
  ['bun', 'bun', ['build', 'src/index.js', '--target', 'node', '--format', 'esm', '--outfile', 'outputs/bun/index.mjs']],
];

let failed = 0;
for (const [name, cmd, args] of steps) {
  console.log(`\n=== building: ${name} ===`);
  const r = spawnSync(cmd, args, { stdio: 'inherit' });
  if (r.status !== 0) {
    failed++;
    console.log(`!!! ${name} exited with status ${r.status}`);
  }
}

console.log(`\nAll builds attempted. ${failed} failed.`);
