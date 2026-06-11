// ESM entry point that consumes a CommonJS dependency.
//
// Every bundler in this comparison is asked to bundle this into a single
// ESM file targeting Node (`format: esm`, `platform/target: node`).
import { dir, file } from './lib.cjs';

console.log('__dirname  ->', dir);
console.log('__filename ->', file);
