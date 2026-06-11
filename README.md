# `__dirname` / `__filename` in ESM output — default bundler behavior

Reproduction + comparison for **[rolldown/rolldown#9719](https://github.com/rolldown/rolldown/issues/9719)**
— _"replace `__dirname` in CJS to `import.meta.dirname` or equivalent for ESM output"_.

Each bundler is run with its **default config — no fix-plugins**.
(Rollup additionally needs `@rollup/plugin-commonjs` just to *read* a CommonJS
file; that's interop, not a `__dirname` fix.)

## The problem

A CommonJS module uses the CJS-only globals `__dirname` / `__filename`.
When a bundler **inlines that CJS module into an ESM bundle** (`format: esm`,
`platform/target: node`), Node no longer provides those globals, so they become
free variables and Node throws at runtime:

```
ReferenceError: __dirname is not defined in ES module scope
```

Same input fed to every bundler:

- [`src/lib.cjs`](src/lib.cjs) — CommonJS, exports `__dirname` / `__filename`
- [`src/index.js`](src/index.js) — ESM entry that imports it

## Run it yourself

```bash
npm install
npm run build      # builds with every bundler -> outputs/<bundler>/
npm run run-all    # runs each ESM output under node, prints pass/fail
```

Per-bundler: `npm run build:rolldown`, `build:esbuild`, `build:rollup`, `build:webpack`, `build:bun`.

Versions: node 24.12.0 · rolldown 1.1.1 · esbuild 0.25.12 · rollup 4.61.1
(+ `@rollup/plugin-commonjs` interop) · webpack 5.107.2 · bun 1.3.13.

## Results

| Bundler | `__dirname` / `__filename` | Runs under node? | resolves to |
|---|---|---|---|
| **rolldown** | ❌ left as free var | 💥 `ReferenceError` | — |
| **esbuild** | ❌ left as free var | 💥 `ReferenceError` | — |
| **rollup** (`@rollup/plugin-commonjs` interop) | ❌ left as free var | 💥 `ReferenceError` | — |
| **webpack** (`target:node`) | ✅ `fileURLToPath(import.meta.url)` | ✅ | **output** chunk dir |
| **bun** (`--target node`) | ⚠️ hard-coded build-time path | ✅ | **source** dir (absolute)¹ |

¹ bun substitutes the **original source** path at build time
([oven-sh/bun#4216](https://github.com/oven-sh/bun/issues/4216)). It runs, but
bakes an absolute build-machine path into the bundle that may not exist on the
deploy machine.

**Only webpack and bun handle it by default** — and via two different strategies.
rolldown, esbuild, and rollup all leave it broken.

## What each bundler emits

**rolldown / esbuild / rollup** — left untouched 💥
```js
dir:  __dirname,    // <-- ReferenceError: __dirname is not defined in ES module scope
file: __filename,
```

**webpack** ✅ — default `node.__dirname/__filename: 'eval-only'` (for `target:node`) rewrites the references:
```js
import { fileURLToPath as __webpack_fileURLToPath__ } from "node:url";
var __webpack_dirname__  = __webpack_fileURLToPath__(import.meta.url.replace(/\/(?:[^\/]*)$/, ""));
var __webpack_filename__ = __webpack_fileURLToPath__(import.meta.url);
// ...every `__dirname` reference becomes `__webpack_dirname__`.
```

**bun (`--target node`)** ✅ but different semantics — hard-codes the **source** path:
```js
var __dirname  = "/abs/path/to/dirname-esm-comparison/src",
    __filename = "/abs/path/to/dirname-esm-comparison/src/lib.cjs";
```

## The semantic caveat

After bundling, `import.meta.url` points at the **emitted chunk**, so webpack's
`import.meta.url`-derived shim gives `__dirname` = directory of the output file,
not the original module's directory. There is no way to preserve original-directory
semantics after bundling. bun's build-time hard-coding preserves the *source*
directory instead, which is usually worse (absolute build-machine path, breaks
when the bundle is moved).

## Takeaway for rolldown

webpack's default (`eval-only`) is the mainstream answer: inject a
`fileURLToPath(import.meta.url)` + `path.dirname` shim, gated on detecting
`__dirname`/`__filename` so unused cases stay zero-cost. rolldown already injects
the analogous `createRequire(import.meta.url)` shim for `require` — extending the
same auto-injection to `__dirname`/`__filename` would close #9719.
