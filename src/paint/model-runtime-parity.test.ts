import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

describe('Paint model lifecycle standalone compatibility', () => {
  it.each([
    'model-inventory',
    'model-inventory-controller',
    'model-operation',
    'model-download',
    'model-removal',
    'model-persistence',
    'seedvr2-availability',
    'upscale-options',
  ])('keeps %s synchronized with canonical TypeScript', (name) => {
    const source = readFileSync(new URL('./engine/' + name + '.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(new URL('../../public/paint/modules/' + name + '.js', import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
