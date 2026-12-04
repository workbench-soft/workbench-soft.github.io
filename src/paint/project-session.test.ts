import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { createProjectSession } from './engine/project-session';

describe('Paint project session identity', () => {
  it('retains the first original and gives each reset a fresh portable-project identity', () => {
    let serial = 0;
    const session = createProjectSession<object>(() => `project-${++serial}`);
    const original = { pixels: 'original' };
    expect(session.rememberOriginal(original)).toBe(true);
    expect(session.rememberOriginal({ pixels: 'edited' })).toBe(false);
    expect(session.original).toBe(original);
    session.adopt(original, 'Ink');
    expect(session.id).toBe('project-1');
    expect(session.name).toBe('Ink');
    session.reset();
    expect(session.id).toBe('project-2');
    expect(session.name).toBe('Untitled');
    expect(session.original).toBeNull();
    expect(session.rememberOriginal({ pixels: 'new artwork' })).toBe(true);
  });

  it('adopts a recovered project identity without copying its immutable original raster', () => {
    const session = createProjectSession<object>(() => 'fresh');
    const original = { canvas: {} };
    session.adopt(original, 'Recovered sketch', 'draft-7');
    expect(session.id).toBe('draft-7');
    expect(session.name).toBe('Recovered sketch');
    expect(session.original).toBe(original);
  });

  it('keeps a load exclusive through document reset and ignores stale release callbacks', () => {
    const session = createProjectSession<object>(() => 'fresh');
    const first = session.beginLoad()!;
    expect(session.beginLoad()).toBeNull();
    session.reset();
    expect(session.loading).toBe(true);
    session.finishLoad(first);
    expect(session.loading).toBe(false);
    const second = session.beginLoad()!;
    session.finishLoad(first);
    expect(session.loading).toBe(true);
    session.finishLoad(second);
    expect(session.loading).toBe(false);
  });
});

for (const module of ['project-session', 'project-open', 'project-commands', 'new-project', 'recovery-lifecycle']) {
  it(`keeps ${module} standalone runtime synchronized with TypeScript`, () => {
    const source = readFileSync(new URL(`./engine/${module}.ts`, import.meta.url), 'utf8');
    const runtime = readFileSync(new URL(`../../public/paint/modules/${module}.js`, import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
}
