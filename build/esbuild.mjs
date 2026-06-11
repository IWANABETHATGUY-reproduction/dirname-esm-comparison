// esbuild — does NOT inject a shim automatically. It emits a warning and
// leaves `__dirname` as a free variable (user is expected to add a
// `--banner`/`--inject` shim themselves).
import { build } from 'esbuild';

const result = await build({
  entryPoints: ['src/index.js'],
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: 'outputs/esbuild/index.mjs',
  logLevel: 'info',
});

for (const w of result.warnings) {
  console.log('[esbuild][warning]', w.text);
}
console.log('[esbuild] done -> outputs/esbuild/index.mjs');
