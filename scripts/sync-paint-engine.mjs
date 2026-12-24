import { readFile, writeFile } from 'node:fs/promises';
import { format } from 'oxfmt';
import ts from 'typescript';
import { paintEngineModules } from './paint-engine-modules.mjs';

export async function transpilePaintModule(path, source) {
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true },
  });
  const header = `// Generated from ${path}. Do not edit directly.\n`;
  const result = await format('module.js', header + outputText, { singleQuote: true, printWidth: 120 });
  if (result.errors.length) throw new Error(`Could not format ${path}.`);
  return result.code;
}

export async function syncPaintModules() {
  for (const module of paintEngineModules) {
    const path = `src/paint/engine/${module}.ts`;
    const source = new URL('../' + path, import.meta.url);
    const target = new URL(`../public/paint/modules/${module}.js`, import.meta.url);
    await writeFile(target, await transpilePaintModule(path, await readFile(source, 'utf8')));
  }
}

if (import.meta.main) await syncPaintModules();
