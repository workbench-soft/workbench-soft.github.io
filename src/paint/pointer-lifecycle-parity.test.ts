import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

describe('Paint input lifecycle standalone runtime', () => {
  it.each(['point-tool', 'wheel-navigation', 'gesture-completion', 'selection-gesture-completion', 'pointer-session'])(
    'keeps %s synchronized with TypeScript',
    (module) => {
      const source = readFileSync(new URL(`./engine/${module}.ts`, import.meta.url), 'utf8');
      const runtime = readFileSync(new URL(`../../public/paint/modules/${module}.js`, import.meta.url), 'utf8');
      const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
      const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
      expect(compile(runtime)).toBe(compile(source));
    },
  );
});
