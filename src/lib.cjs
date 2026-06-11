'use strict';

// A CommonJS module that uses the CJS-only globals `__dirname` / `__filename`.
//
// When a bundler inlines this CJS module into an ESM output bundle, these
// globals are no longer provided by the Node module wrapper, so they become
// free variables and Node throws at runtime:
//   ReferenceError: __dirname is not defined in ES module scope
module.exports = {
  dir: __dirname,
  file: __filename,
};
