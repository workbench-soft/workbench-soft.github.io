import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { drawingSamples, gestureCommitRegion } from './engine/drawing-gesture';
import { pressureSegments, strokePressure } from './engine/stroke-pressure';

describe('Paint drawing gesture primitives', () => {
  it('retains all pen samples and the final event with current modifiers', () => {
    const event = {
      clientX: 8,
      clientY: 9,
      pointerId: 3,
      pointerType: 'pen',
      pressure: 0.8,
      type: 'pointermove',
      shiftKey: true,
      ctrlKey: false,
      metaKey: false,
      getCoalescedEvents: vi.fn(() => [{ clientX: 2, clientY: 3, pressure: 0.4 }]),
    };
    const samples = drawingSamples(event, true);
    expect(samples).toHaveLength(2);
    expect(samples[0]).toMatchObject({ clientX: 2, clientY: 3, pressure: 0.4, pointerId: 3, shiftKey: true });
    expect(samples[1]).toBe(event);
  });

  it('does not request coalesced samples for latest-only previews', () => {
    const event = {
      clientX: 0,
      clientY: 0,
      pointerId: 1,
      pointerType: 'mouse',
      pressure: 1,
      type: 'pointermove',
      shiftKey: false,
      ctrlKey: false,
      metaKey: false,
      getCoalescedEvents: vi.fn(),
    };
    expect(drawingSamples(event, false)).toEqual([event]);
    expect(event.getCoalescedEvents).not.toHaveBeenCalled();
  });

  it('retains accumulated stroke bounds and accounts for arrowheads', () => {
    const region = { x: 2, y: 3, w: 5, h: 6 };
    const gesture = {
      kind: 'arrow',
      start: { x: 40, y: 40 },
      last: { x: 50, y: 50 },
      width: 4,
      commitRegion: region,
    };
    expect(gestureCommitRegion(gesture, false, 100, 100)).toBe(region);
    expect(gestureCommitRegion(gesture, true, 100, 100)).toEqual({ x: 21, y: 21, w: 48, h: 48 });
  });

  it('keeps pen pressure bounded and ignores release pressure', () => {
    expect(strokePressure('brush', { pointerType: 'pen', type: 'pointermove', pressure: 0 })).toBe(0.1);
    expect(strokePressure('brush', { pointerType: 'pen', type: 'pointerup', pressure: 0 }, 0.7)).toBe(0.7);
    expect(strokePressure('clone', { pointerType: 'pen', type: 'pointermove', pressure: 0.2 })).toBe(1);
    const draw = vi.fn();
    const end = { x: 10, y: 0 };
    pressureSegments({ x: 0, y: 0 }, end, 10, 0.2, 0.8, draw);
    expect(draw).toHaveBeenLastCalledWith(end, end, 8);
  });
});

for (const module of ['drawing-gesture', 'stroke-pressure']) {
  it(`keeps ${module} standalone runtime synchronized with TypeScript`, () => {
    const source = readFileSync(new URL(`./engine/${module}.ts`, import.meta.url), 'utf8');
    const runtime = readFileSync(new URL(`../../public/paint/modules/${module}.js`, import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
}
