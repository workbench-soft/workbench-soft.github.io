import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { expect, it } from 'vitest';

it('keeps project PNG admission identical in the TypeScript and standalone runtimes', () => {
  const source = readFileSync(new URL('./engine/project-raster-admission.ts', import.meta.url), 'utf8');
  const runtime = readFileSync(
    new URL('../../public/paint/modules/project-raster-admission.js', import.meta.url),
    'utf8',
  );
  const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
  const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
  expect(compile(runtime)).toBe(compile(source));
});
