import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { createHistory } from './engine/history';

function state(activeId = 1) {
  return { activeId, revision: Symbol(), layers: [{}] };
}

describe('Paint history controller', () => {
  it('does not capture snapshots for empty history', () => {
    const history = createHistory<ReturnType<typeof state>>();
    const capture = vi.fn(state);
    expect(history.undo(capture)).toBeNull();
    expect(history.redo(capture)).toBeNull();
    expect(capture).not.toHaveBeenCalled();
  });

  it('moves original snapshot references between undo and redo', () => {
    const history = createHistory<ReturnType<typeof state>>();
    const before = state();
    const after = state();
    history.remember(before, vi.fn());
    expect(history.canUndo).toBe(true);
    expect(history.undo(() => after)?.state).toBe(before);
    expect(history.canUndo).toBe(false);
    expect(history.canRedo).toBe(true);
    expect(history.redo(() => before)?.state).toBe(after);
    expect(history.past[0]).toBe(before);
    expect(history.canRedo).toBe(false);
  });

  it('discards redo on divergent edits and delegates the memory budget', () => {
    const history = createHistory<ReturnType<typeof state>>();
    history.remember(state(), vi.fn());
    history.undo(state);
    const trim = vi.fn((states: ReturnType<typeof state>[]) => states.splice(0, 1));
    history.remember(state(), trim);
    expect(history.canRedo).toBe(false);
    expect(trim).toHaveBeenCalledWith(history.past);
    expect(history.canUndo).toBe(false);
  });

  it('propagates resize markers through undo and redo', () => {
    const history = createHistory<ReturnType<typeof state>>();
    const before = state();
    const after = state();
    history.resized.add(before);
    history.remember(before, vi.fn());
    expect(history.undo(() => after)).toEqual({ state: before, clearMask: true });
    expect(history.resized.has(after)).toBe(true);
    expect(history.redo(() => before)).toEqual({ state: after, clearMask: true });
  });

  it('clears the mask only when necessary for ordinary layer transitions', () => {
    const history = createHistory<ReturnType<typeof state>>();
    history.remember(state(1), vi.fn());
    expect(history.undo(() => state(2))?.clearMask).toBe(true);
    history.remember(state(2), vi.fn());
    expect(history.undo(() => state(2))?.clearMask).toBe(false);
  });

  it('restores recovered stacks by reference and resets them on a new project', () => {
    const history = createHistory<ReturnType<typeof state>>();
    const past = [state()];
    const next = [state()];
    history.replace(past, next);
    expect(history.past).toBe(past);
    expect(history.next).toBe(next);
    history.reset();
    expect(history.canUndo).toBe(false);
    expect(history.canRedo).toBe(false);
    expect(past).toHaveLength(1);
    expect(next).toHaveLength(1);
  });
});

it('keeps the standalone history runtime synchronized with TypeScript', () => {
  const source = readFileSync(new URL('./engine/history.ts', import.meta.url), 'utf8');
  const runtime = readFileSync(new URL('../../public/paint/modules/history.js', import.meta.url), 'utf8');
  const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
  const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
  expect(compile(runtime)).toBe(compile(source));
});
