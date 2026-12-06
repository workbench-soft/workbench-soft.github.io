import { readFile, writeFile } from 'node:fs/promises';
import { format } from 'oxfmt';
import ts from 'typescript';
import { paintEngineModules } from './paint-engine-modules.mjs';

export async function syncPaintModules() {
  for (const module of paintEngineModules) {
    const path = `src/paint/engine/${module}.ts`;
    const source = new URL('../' + path, import.meta.url);
    const target = new URL(`../public/paint/modules/${module}.js`, import.meta.url);
    const { outputText } = ts.transpileModule(await readFile(source, 'utf8'), {
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true },
    });
    const result = await format(`${module}.js`, `// Generated from ${path}. Do not edit directly.\n` + outputText, {
      singleQuote: true,
      printWidth: 120,
    });
    if (result.errors.length) throw new Error(`Could not format generated Paint module ${module}.`);
    await writeFile(target, result.code);
  }
}

if (import.meta.main) await syncPaintModules();
