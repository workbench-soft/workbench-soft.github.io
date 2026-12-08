import { describe, expect, it, vi } from 'vitest';
import { createTransformEditPreparation } from './engine/transform-edit-preparation.js';

const original = { x: 1000, y: 900, w: 24, h: 24 };
const raster = () => ({ width: 4000, height: 2000 }) as HTMLCanvasElement;

function fixture() {
  let layer: { canvas: HTMLCanvasElement; text?: unknown } = { canvas: raster() };
  const retained = new Set<HTMLCanvasElement>();
  const before = { revision: Symbol() };
  const ports = {
    active: () => layer,
    bounds: vi.fn((): typeof original | null => original),
    hasRetainedSource: (canvas: HTMLCanvasElement) => retained.has(canvas),
    snapshot: vi.fn(() => before),
    copy: vi.fn(() => before),
    blank: vi.fn(raster),
    replace: vi.fn((canvas: HTMLCanvasElement) => {
      layer = { ...layer, canvas };
    }),
  };
  const prepare = createTransformEditPreparation(ports);
  const gesture = () => ({ original, sourceCanvas: layer.canvas });
  return { ports, before, retained, prepare, gesture, setText: () => (layer = { ...layer, text: {} }) };
}

describe('Paint transform surface preparation', () => {
  it('rebuilds exact whole-raster transforms without copying or changing the original', () => {
    const { ports, before, retained, prepare, gesture } = fixture();
    const source = gesture().sourceCanvas;
    expect(prepare(gesture())).toBe(before);
    expect(ports.active().canvas).not.toBe(source);
    for (let i = 0; i < 24; i++) {
      retained.add(ports.active().canvas);
      expect(prepare(gesture())).toBe(before);
    }
    expect(ports.copy).not.toHaveBeenCalled();
    expect(ports.blank).toHaveBeenCalledTimes(25);
    expect(ports.replace).toHaveBeenCalledTimes(25);
    expect(ports.bounds).toHaveBeenCalledTimes(1);
    expect([source.width, source.height]).toEqual([4000, 2000]);
  });

  it('retains full copy-on-write for unverified imported or recovered transform metadata', () => {
    const { ports, retained, prepare, gesture, before } = fixture();
    retained.add(gesture().sourceCanvas);
    expect(prepare(gesture())).toBe(before);
    expect(ports.copy).toHaveBeenCalledOnce();
    expect(ports.blank).not.toHaveBeenCalled();
    expect(ports.replace).not.toHaveBeenCalled();
  });

  it.each(['selection', 'text', 'different source', 'unknown bounds', 'different bounds'])(
    'preserves the copy path for %s',
    (kind) => {
      const { ports, before, prepare, gesture, setText } = fixture();
      const request = { ...gesture(), pendingSelection: kind === 'selection' };
      if (kind === 'text') setText();
      if (kind === 'different source') request.sourceCanvas = raster();
      if (kind === 'unknown bounds') ports.bounds.mockReturnValue(null);
      if (kind === 'different bounds') request.original = { ...original, w: 20 };
      expect(prepare(request)).toBe(before);
      expect(ports.copy).toHaveBeenCalledOnce();
      expect(ports.blank).not.toHaveBeenCalled();
      expect(ports.replace).not.toHaveBeenCalled();
    },
  );
});
