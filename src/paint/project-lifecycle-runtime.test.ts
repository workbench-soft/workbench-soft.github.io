import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { expect, it } from 'vitest';

for (const module of ['project-opening', 'project-commands', 'recovery-startup', 'recovery-preference', 'new-image']) {
  it(`keeps the standalone ${module} runtime synchronized with TypeScript`, () => {
    const source = readFileSync(new URL(`./engine/${module}.ts`, import.meta.url), 'utf8');
    const runtime = readFileSync(new URL(`../../public/paint/modules/${module}.js`, import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
}
