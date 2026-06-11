// webpack — for `target: 'node'` the default `node.__dirname` / `node.__filename`
// is `'eval-only'`, which rewrites the CJS globals to their `import.meta`
// equivalents when emitting an ES module (`output.module: true`).
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import webpack from 'webpack';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const compiler = webpack({
  mode: 'production',
  target: 'node',
  entry: path.resolve(root, 'src/index.js'),
  experiments: { outputModule: true },
  optimization: { minimize: false },
  // Leave node.__dirname/__filename at their default ('eval-only' for node).
  output: {
    path: path.resolve(root, 'outputs/webpack'),
    filename: 'index.mjs',
    module: true,
    library: { type: 'module' },
    chunkFormat: 'module',
  },
});

await new Promise((resolve, reject) => {
  compiler.run((err, stats) => {
    if (err) return reject(err);
    if (stats?.hasErrors()) {
      console.error(stats.toString({ colors: false, errors: true }));
      return reject(new Error('webpack build failed'));
    }
    console.log('[webpack] done -> outputs/webpack/index.mjs');
    compiler.close(() => resolve());
  });
});
