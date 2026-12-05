import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { routePointerMovement } from './engine/pointer-movement';

function fixture(kind: string) {
  const point = { x: 30, y: 30 };
  const g = {
    kind,
    pointerId: 1,
    start: { x: 10, y: 10 },
    last: { x: 20, y: 20 },
    x: 20,
    y: 20,
    constrained: true,
    lastEvent: { clientX: 25, clientY: 25, pointerId: 1 },
    pointerOffset: { x: -2, y: -3 },
    pressure: 1,
  };
  const event = {
    clientX: 30,
    clientY: 30,
    pointerId: 1,
    pointerType: 'pen',
    pressure: 0.4,
    shiftKey: false,
    ctrlKey: false,
    metaKey: false,
    altKey: false,
  };
  const ports = {
    point: vi.fn(() => point),
    direction: vi.fn((_g: typeof g, p: typeof point) => p),
    pan: vi.fn(),
    maskStroke: vi.fn(),
    maskTransform: vi.fn(),
    overlay: vi.fn(),
    transform: vi.fn(),
    resize: vi.fn(),
    paint: vi.fn(),
    refreshIndicators: vi.fn(),
    draw: vi.fn(),
  };
  return { g, event, ports };
}

describe('Paint pointer movement routing', () => {
  it('ignores movement from a pointer that does not own the gesture', () => {
    const { g, event, ports } = fixture('brush');
    routePointerMovement(g, { ...event, pointerId: 2 }, false, ports);
    expect(ports.point).not.toHaveBeenCalled();
    expect(ports.draw).not.toHaveBeenCalled();
  });

  it('continues a pan from the previous raw position after releasing Shift', () => {
    const { g, event, ports } = fixture('pan');
    routePointerMovement(g, event, false, ports);
    expect(ports.pan).toHaveBeenCalledWith(5, 5);
    expect(g.last).toEqual({ x: 30, y: 30 });
    expect(ports.point).not.toHaveBeenCalled();
  });

  it('preserves pointer offset and pressure for batched drawing samples', () => {
    const { g, event, ports } = fixture('brush');
    const previous = g.lastEvent;
    routePointerMovement(g, event, true, ports);
    expect(ports.draw).toHaveBeenCalledWith(g, { x: 28, y: 27 }, event, previous, 0.4, true);
    expect(g.lastEvent).toEqual({ clientX: 30, clientY: 30, pointerId: 1 });
  });

  it('routes inpaint mask strokes and transforms separately from ordinary drawing', () => {
    const { g, event, ports } = fixture('inpaintBrush');
    routePointerMovement(g, event, true, ports);
    expect(ports.maskStroke).toHaveBeenCalledWith(g, { x: 28, y: 27 });
    expect(ports.paint).not.toHaveBeenCalled();
    g.kind = 'inpaintMaskTransform';
    routePointerMovement(g, event, false, ports);
    expect(ports.maskTransform).toHaveBeenCalledWith(g, { x: 28, y: 27 }, event);
    expect(ports.overlay).toHaveBeenCalledOnce();
    expect(ports.draw).not.toHaveBeenCalled();
  });

  it('preserves the constrained resize handle position after geometry changes', () => {
    const { g, event, ports } = fixture('resize');
    const resize = {
      ...g,
      corner: 'se',
      bounds: { x: 0, y: 0, w: 20, h: 20 },
      target: { x: 0, y: 0, w: 30, h: 40 },
    };
    routePointerMovement(resize, { ...event, shiftKey: true }, false, ports);
    expect(resize.last).toEqual({ x: 20, y: 30 });
    expect(ports.resize).toHaveBeenCalledOnce();
    expect(ports.refreshIndicators).toHaveBeenCalledOnce();
  });

  it('keeps standalone runtime synchronized with TypeScript', () => {
    const source = readFileSync(new URL('./engine/pointer-movement.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(new URL('../../public/paint/modules/pointer-movement.js', import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
