import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { expect, it } from 'vitest';

it('keeps standalone brush coverage synchronized with TypeScript', () => {
  const source = readFileSync(new URL('./engine/brush-feather.ts', import.meta.url), 'utf8');
  const runtime = readFileSync(new URL('../../public/paint/modules/brush-feather.js', import.meta.url), 'utf8');
  const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
  const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
  expect(compile(runtime)).toBe(compile(source));
});
