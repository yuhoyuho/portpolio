// Test process only: render repository TSX without adding a runtime dependency.
import { registerHooks } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { resolve as pathResolve } from 'node:path';
import ts from 'typescript';
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith('@/') || (specifier.startsWith('.') && /\.(tsx?|jsx?)$/.test(fileURLToPath(context.parentURL ?? import.meta.url)))) {
      const base = specifier.startsWith('@/') ? pathToFileURL(pathResolve('src', specifier.slice(2))).href : new URL(specifier, context.parentURL).href;
      for (const suffix of ['', '.ts', '.tsx', '/index.ts']) {
        const url = base + suffix;
        if (existsSync(fileURLToPath(url)) && /\.tsx?$/.test(url)) return { url, shortCircuit: true };
      }
    }
    // Its CommonJS default is a namespace object in plain Node; unwrap it like the bundler does.
    if (specifier === 'next/image') return { url: `data:text/javascript,${encodeURIComponent(`import m from ${JSON.stringify(next('next/image.js', context).url)};export default m.default;`)}`, format: 'module', shortCircuit: true };
    if (specifier === 'next/link' || specifier === 'next/navigation') return next(`${specifier}.js`, context);
    return next(specifier, context);
  },
  load(url, context, next) {
    if (/\.tsx?$/.test(url)) return { format: 'module', source: ts.transpileModule(readFileSync(new URL(url), 'utf8'), { compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText, shortCircuit: true };
    return next(url, context);
  }
});
