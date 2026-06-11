// rolldown — the bundler in question (rolldown/rolldown#9719).
import { build } from 'rolldown';

await build({
  input: 'src/index.js',
  platform: 'node',
  output: {
    dir: 'outputs/rolldown',
    format: 'esm',
    entryFileNames: 'index.mjs',
    minify: false,
  },
});

console.log('[rolldown] done -> outputs/rolldown/index.mjs');
