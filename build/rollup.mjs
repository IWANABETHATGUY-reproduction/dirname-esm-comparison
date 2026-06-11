// Rollup — default behavior. Rollup cannot read a CommonJS module at all without
// @rollup/plugin-commonjs, so we include it (+ node-resolve) purely as interop to
// LOAD the .cjs file. Those plugins are not a `__dirname` fix — Rollup core still
// leaves `__dirname`/`__filename` as free variables in ESM output.
import { rollup } from 'rollup';
import commonjs from '@rollup/plugin-commonjs';
import { nodeResolve } from '@rollup/plugin-node-resolve';

const bundle = await rollup({
  input: 'src/index.js',
  plugins: [nodeResolve({ exportConditions: ['node'] }), commonjs()],
});

await bundle.write({
  dir: 'outputs/rollup',
  format: 'es',
  entryFileNames: 'index.mjs',
});
await bundle.close();

console.log('[rollup] done -> outputs/rollup/index.mjs');
