import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { expect, it } from 'vitest';

const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;

it.each(['manual-guides', 'alignment-overlay', 'ruler-renderer', 'recent-dialog', 'inpaint-popover'])(
  'ships the canonical %s implementation at its standalone path',
  (name) => {
    const source = readFileSync(new URL('./engine/' + name + '.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(new URL('../../public/paint/modules/' + name + '.js', import.meta.url), 'utf8');
    expect(compile(runtime)).toBe(compile(source));
  },
);
