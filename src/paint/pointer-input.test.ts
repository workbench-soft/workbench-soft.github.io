import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { createTouchTracker, exceedsTouchSlop, shouldDeferPointerAction } from './engine/pointer-input';

describe('Paint pointer input', () => {
  it('tracks independent pointers and returns previous positions for drag deltas', () => {
    const tracker = createTouchTracker();
    tracker.set(1, { x: 1, y: 2 });
    tracker.set(2, { x: 4, y: 6 });
    expect(tracker.size).toBe(2);
    expect(tracker.update(1, { x: 4, y: 2 })).toEqual({ x: 1, y: 2 });
    expect(tracker.metrics()).toEqual({ center: { x: 4, y: 4 }, distance: 4 });
    expect(tracker.update(99, { x: 0, y: 0 })).toBeUndefined();
    expect(tracker.size).toBe(2);
  });

  it('recalculates pinch metrics after removing a finger and clears captured IDs', () => {
    const tracker = createTouchTracker();
    tracker.set(1, { x: 0, y: 0 });
    tracker.set(2, { x: 3, y: 4 });
    tracker.set(3, { x: 6, y: 8 });
    expect(tracker.metrics()?.distance).toBe(5);
    expect(tracker.delete(1)).toBe(true);
    expect(tracker.metrics()?.center).toEqual({ x: 4.5, y: 6 });
    expect([...tracker.keys()]).toEqual([2, 3]);
    tracker.delete(2);
    expect(tracker.metrics()).toBeNull();
    tracker.clear();
    expect(tracker.size).toBe(0);
    expect(tracker.has(3)).toBe(false);
  });

  it('defers click-only tools without deferring handles, brushes or explicit pan', () => {
    for (const tool of ['text', 'wand', 'smart', 'fill', 'eyedropper']) {
      expect(shouldDeferPointerAction(true, false, false, tool, false)).toBe(true);
    }
    expect(shouldDeferPointerAction(true, false, false, 'clone', true)).toBe(true);
    expect(shouldDeferPointerAction(true, false, false, 'clone', false)).toBe(false);
    expect(shouldDeferPointerAction(true, false, false, 'brush', false)).toBe(false);
    expect(shouldDeferPointerAction(true, true, false, 'text', false)).toBe(false);
    expect(shouldDeferPointerAction(true, false, true, 'text', false)).toBe(false);
    expect(shouldDeferPointerAction(false, false, false, 'text', false)).toBe(false);
  });

  it('only switches a pending tap to pan beyond eight CSS pixels', () => {
    const origin = { x: 0, y: 0 };
    expect(exceedsTouchSlop(origin, { x: 8, y: 0 })).toBe(false);
    expect(exceedsTouchSlop(origin, { x: 6, y: 6 })).toBe(true);
  });
});

it('keeps standalone pointer input synchronized with TypeScript', () => {
  const source = readFileSync(new URL('./engine/pointer-input.ts', import.meta.url), 'utf8');
  const runtime = readFileSync(new URL('../../public/paint/modules/pointer-input.js', import.meta.url), 'utf8');
  const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
  const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
  expect(compile(runtime)).toBe(compile(source));
});
