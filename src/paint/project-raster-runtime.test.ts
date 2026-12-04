import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { expect, it } from 'vitest';

for (const name of ['project-raster-admission', 'project-raster-cache', 'project-raster-envelope']) {
  it(`keeps ${name} identical in TypeScript and the standalone runtime`, () => {
    const source = readFileSync(new URL(`./engine/${name}.ts`, import.meta.url), 'utf8');
    const runtime = readFileSync(new URL(`../../public/paint/modules/${name}.js`, import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
}
