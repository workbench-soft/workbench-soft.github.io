import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { createAutosaveCheckpoint } from './engine/autosave-checkpoint';
import { encodeAutosaveRecord } from './engine/autosave-record';
import { createAutosaveController } from './engine/autosave-controller';

const state = (activeId = 1) => ({ revision: Symbol(), activeId });

function fixture() {
  const original = state();
  const context = {
    ...state(),
    id: 'draft',
    name: 'Paint',
    generation: Symbol(),
    original,
    past: [original],
    next: [] as ReturnType<typeof state>[],
    ready: true,
    enabled: true,
    gesture: null,
    loading: false,
    opacityEdit: null,
  };
  const write = vi.fn(async () => {});
  const onCommit = vi.fn();
  const onError = vi.fn();
  const controller = createAutosaveController({
    read: () => context,
    snapshot: () => ({ revision: context.revision, activeId: context.activeId }),
    encode: async (value) => value.activeId,
    write,
    onStatus: vi.fn(),
    onError,
    onCheckpoint: vi.fn(),
    onCommit,
  });
  return { context, controller, write, onCommit, onError };
}

describe('Paint typed autosave lifecycle', () => {
  it('tracks revision, generation, layer selection and ordered history identity', () => {
    const { context } = fixture();
    const checkpoint = createAutosaveCheckpoint<ReturnType<typeof state>>();
    checkpoint.mark(context, context, context.past, context.next);
    expect(checkpoint.current(context)).toBe(true);
    expect(checkpoint.current({ ...context, activeId: 2 })).toBe(false);
    expect(checkpoint.current({ ...context, generation: Symbol() })).toBe(false);
    expect(checkpoint.current({ ...context, past: [state()] })).toBe(false);
    checkpoint.reset();
    expect(checkpoint.current(context)).toBe(false);
  });

  it('encodes current, baseline, undo and redo in order with a shared pixel map', async () => {
    const project = state(1);
    const baseline = state(2);
    const undo = state(3);
    const redo = state(4);
    const maps: unknown[] = [];
    const result = await encodeAutosaveRecord(
      { id: 'draft', name: 'Paint', original: baseline },
      project,
      [undo],
      [redo],
      async (value, pixels) => {
        maps.push(pixels);
        return value.activeId;
      },
    );
    expect(result).toMatchObject({ project: 1, baseline: 2, undo: [3], redo: [4] });
    expect(maps).toHaveLength(4);
    expect(maps.every((map) => map === maps[0])).toBe(true);
  });

  it('commits a dirty checkpoint once and avoids redundant writes', async () => {
    const { controller, write, onCommit } = fixture();
    expect(await controller.flush(true)).toBe(true);
    expect(controller.current()).toBe(true);
    expect(await controller.flush(true)).toBe(true);
    expect(write).toHaveBeenCalledOnce();
    expect(onCommit).toHaveBeenCalledOnce();
  });

  it('refuses disabled recovery and reports write failure without marking saved', async () => {
    const { context, controller, write, onError } = fixture();
    context.enabled = false;
    expect(await controller.flush(true)).toBe(false);
    expect(write).not.toHaveBeenCalled();
    context.enabled = true;
    write.mockRejectedValueOnce(new Error('Storage unavailable'));
    expect(await controller.flush(true)).toBe(false);
    expect(controller.current()).toBe(false);
    expect(onError).toHaveBeenCalledOnce();
    controller.cancel();
  });
});

for (const module of ['autosave-checkpoint', 'autosave-record', 'autosave-controller']) {
  it(`keeps ${module} standalone runtime synchronized with TypeScript`, () => {
    const source = readFileSync(new URL(`./engine/${module}.ts`, import.meta.url), 'utf8');
    const runtime = readFileSync(new URL(`../../public/paint/modules/${module}.js`, import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
}
