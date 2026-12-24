import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { expect, it } from 'vitest';

it('keeps the standalone browser module synchronized with the TypeScript source', () => {
  const source = readFileSync(new URL('./engine/unsaved-project-guard.ts', import.meta.url), 'utf8');
  const runtime = readFileSync(new URL('../../public/paint/modules/unsaved-project-guard.js', import.meta.url), 'utf8');
  const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
  const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
  expect(compile(runtime)).toBe(compile(source));
});
