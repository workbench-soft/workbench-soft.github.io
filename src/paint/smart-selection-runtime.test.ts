import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { expect, it } from 'vitest';

for (const module of [
  'smart-worker-session',
  'smart-selection-session',
  'smart-selection',
  'smart-selection-raster',
  'smart-keyboard',
  'smart-object-selection',
  'smart-request-queue',
]) {
  it(`keeps ${module} standalone runtime synchronized with TypeScript`, () => {
    const source = readFileSync(new URL(`./engine/${module}.ts`, import.meta.url), 'utf8');
    const runtime = readFileSync(new URL(`../../public/paint/modules/${module}.js`, import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
}
