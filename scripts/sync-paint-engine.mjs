import { readFile, writeFile } from 'node:fs/promises';
import ts from 'typescript';

const source = new URL('../src/paint/engine/unsaved-project-guard.ts', import.meta.url);
const target = new URL('../public/paint/modules/unsaved-project-guard.js', import.meta.url);
const { outputText } = ts.transpileModule(await readFile(source, 'utf8'), {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true },
});
await writeFile(
  target,
  '// Generated from src/paint/engine/unsaved-project-guard.ts. Do not edit directly.\n' + outputText,
);
