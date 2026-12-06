import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { moveDrawingGesture } from './engine/drawing-movement';

function fixture(kind: string) {
  const g = {
    kind,
    start: { x: 20, y: 20 },
    last: { x: 20, y: 20 },
    width: 4,
    pressure: 1,
    points: [] as { x: number; y: number }[],
  };
  const event = { clientX: 30, clientY: 30, shiftKey: false, ctrlKey: false, metaKey: false };
  const point = { x: 30, y: 30 };
  const ports = {
    width: 100,
    height: 100,
    isShape: (kind: string) => ['rect', 'line'].includes(kind),
    isSelection: (kind: string) => ['lasso', 'rectSelect'].includes(kind),
    direction: vi.fn((p: typeof point) => p),
    geometry: vi.fn((from: typeof point, to: typeof point) => ({ from, to })),
    drawShape: vi.fn(),
    cloneLine: vi.fn(),
    freehandStroke: vi.fn(),
    paint: vi.fn(),
    refreshIndicators: vi.fn(),
  };
  return { g, event, point, ports };
}

describe('Paint drawing movement', () => {
  it('accumulates dirty regions and defers rendering without losing freehand samples', () => {
    const { g, event, point, ports } = fixture('brush');
    moveDrawingGesture(g, point, event, undefined, 0.5, true, ports);
    expect(ports.freehandStroke).toHaveBeenCalledWith({ x: 20, y: 20 }, point, g, 0.5);
    expect(g).toMatchObject({ dirtyRegion: { x: 15, y: 15, w: 20, h: 20 }, last: point });
    expect(ports.paint).not.toHaveBeenCalled();
    const next = { x: 40, y: 40 };
    moveDrawingGesture(g, next, { ...event, clientX: 40, clientY: 40 }, event, 0.7, false, ports);
    expect(g).toMatchObject({ commitRegion: { x: 15, y: 15, w: 30, h: 30 } });
    expect(ports.paint).toHaveBeenCalledOnce();
  });

  it('suppresses identical samples but retains pressure changes', () => {
    const { g, event, point, ports } = fixture('brush');
    moveDrawingGesture(g, point, event, event, 1, false, ports);
    expect(ports.freehandStroke).not.toHaveBeenCalled();
    expect(ports.refreshIndicators).toHaveBeenCalledOnce();
    moveDrawingGesture(g, point, event, event, 0.5, false, ports);
    expect(ports.freehandStroke).toHaveBeenCalledOnce();
  });

  it('routes clone and lasso gestures without drawing unrelated pixels', () => {
    const { g, event, point, ports } = fixture('clone');
    moveDrawingGesture(g, point, event, undefined, 1, false, ports);
    expect(ports.cloneLine).toHaveBeenCalledOnce();
    expect(ports.freehandStroke).not.toHaveBeenCalled();
    g.kind = 'lasso';
    moveDrawingGesture(g, { x: 40, y: 40 }, event, undefined, 1, false, ports);
    expect(g.points).toEqual([{ x: 40, y: 40 }]);
    expect(ports.cloneLine).toHaveBeenCalledOnce();
  });

  it('preserves centered and constrained box geometry', () => {
    const { g, event, point, ports } = fixture('rect');
    moveDrawingGesture(g, point, { ...event, shiftKey: true, ctrlKey: true }, undefined, 1, false, ports);
    expect(ports.geometry).toHaveBeenCalledWith(g.start, point, true, true, true);
    expect(ports.drawShape).toHaveBeenCalledWith(g, point);
  });

  it('keeps standalone runtime synchronized with TypeScript', () => {
    const source = readFileSync(new URL('./engine/drawing-movement.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(new URL('../../public/paint/modules/drawing-movement.js', import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
