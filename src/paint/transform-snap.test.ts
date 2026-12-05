import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { resolveTransformSnap } from './engine/transform-snap';

describe('transform snapping policy', () => {
  const bounds = { x: 10, y: 10, w: 20, h: 20 };
  const guides = { x: { index: 0, target: 12, delta: 2 } };

  function fixture(handle = -1) {
    const targets = { x: [12], y: [] };
    const g: {
      handle: number;
      snapTargets?: typeof targets;
      previousSnap?: typeof guides;
      snapGuides?: typeof guides | null;
    } = {
      handle,
    };
    const getTargets = vi.fn(() => targets);
    const snap = vi.fn(() => ({ bounds: { ...bounds, x: 12 }, guides }));
    const run = (enabled = true, bypass = false) =>
      resolveTransformSnap(g, bounds, enabled, bypass, 100, 100, 1, getTargets, snap);
    return { g, getTargets, snap, run };
  }

  it('caches targets and retains guide history', () => {
    const { g, getTargets, snap, run } = fixture();
    expect(run().x).toBe(12);
    expect(g.snapGuides).toBe(guides);
    run();
    expect(getTargets).toHaveBeenCalledTimes(1);
    expect(snap).toHaveBeenLastCalledWith(bounds, g.snapTargets, 1, -1, guides);
  });

  it('clears guide history when bypassed or disabled', () => {
    const { g, snap, run } = fixture();
    run();
    expect(run(true, true)).toBe(bounds);
    expect(run(false)).toBe(bounds);
    expect(g.previousSnap).toEqual({});
    expect(g.snapGuides).toBeNull();
    expect(snap).toHaveBeenCalledTimes(1);
  });

  it('rejects translation completely outside the document', () => {
    const { g, snap, run } = fixture();
    snap.mockReturnValue({ bounds: { ...bounds, x: 100 }, guides });
    expect(run()).toBe(bounds);
    expect(g.previousSnap).toEqual({});
    expect(g.snapGuides).toBeNull();
  });

  it('permits partially visible translation but rejects out-of-bounds resizing', () => {
    const move = fixture();
    const resize = fixture(0);
    const result = { bounds: { ...bounds, x: -5 }, guides };
    move.snap.mockReturnValue(result);
    resize.snap.mockReturnValue(result);
    expect(move.run().x).toBe(-5);
    expect(resize.run()).toBe(bounds);
  });
});

it('keeps standalone transform snapping synchronized with TypeScript', () => {
  const source = readFileSync(new URL('./engine/transform-snap.ts', import.meta.url), 'utf8');
  const runtime = readFileSync(new URL('../../public/paint/modules/transform-snap.js', import.meta.url), 'utf8');
  const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
  const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
  expect(compile(runtime)).toBe(compile(source));
});
