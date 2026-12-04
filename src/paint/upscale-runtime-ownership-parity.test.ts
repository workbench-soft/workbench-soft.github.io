import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

describe('Paint neural runtime source parity', () => {
  it.each(['upscale-runtime', 'upscale-runtime-request', 'upscale-runtime-tensors', 'upscale-runtime-attempts'])(
    'ships the canonical %s implementation',
    (name) => {
      const source = readFileSync(new URL('./engine/' + name + '.ts', import.meta.url), 'utf8');
      const runtime = readFileSync(new URL('../../public/paint/modules/' + name + '.js', import.meta.url), 'utf8');
      const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
      const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
      expect(compile(runtime)).toBe(compile(source));
    },
  );
});
