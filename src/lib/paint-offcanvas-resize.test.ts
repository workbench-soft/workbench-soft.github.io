import { describe, expect, it } from 'vitest';
import { transformGeometry } from '../../public/paint/modules/transform-geometry.js';

const start = { x: 0, y: 0 };
const original = { x: -30, y: 20, w: 40, h: 50 };

function resize(handle: number, dx: number, dy: number, preserve = false, bounds = original) {
  return transformGeometry({ original: bounds, start, handle, rotate: false }, { x: dx, y: dy }, preserve, 100, 100);
}

describe('Paint off-canvas layer resizing', () => {
  it('keeps the unchanged off-canvas layer at its original coordinates', () => {
    const result = resize(3, 0, 0);
    expect(result.changed).toBe(false);
    expect(result.bounds).toEqual(original);
    expect(result.matrix).toEqual([1, 0, 0, 1, 0, 0]);
  });

  it('does not snap or clamp when a gesture returns to its starting point', () => {
    const bounds = { x: -150, y: 20, w: 40, h: 50 };
    for (const handle of [-1, 0, 1, 2, 3]) {
      const result = transformGeometry(
        { original: bounds, start, handle, rotate: false },
        start,
        false,
        100,
        100,
        (value) => ({ ...value, x: 0 }),
      );
      expect(result.changed).toBe(false);
      expect(result.bounds).toEqual(bounds);
      expect(result.matrix).toEqual([1, 0, 0, 1, 0, 0]);
    }
  });

  it('preserves the opposite corner when resizing a partially hidden layer', () => {
    const result = resize(0, -10, -5);
    expect(result.bounds).toEqual({ x: -40, y: 15, w: 50, h: 55 });
    expect(result.bounds.x + result.bounds.w).toBe(original.x + original.w);
    expect(result.bounds.y + result.bounds.h).toBe(original.y + original.h);
  });

  it('preserves the aspect ratio without moving a hidden anchor', () => {
    const result = resize(3, 20, 25, true);
    expect(result.bounds).toEqual({ x: -30, y: 20, w: 60, h: 75 });
    expect(result.matrix).toEqual([1.5, 0, 0, 1.5, 15, -10]);
  });

  it('does not force existing rotated bounds to shrink during an unrelated resize', () => {
    const bounds = { x: -20, y: 5, w: 130, h: 80 };
    const result = resize(3, 0, -10, false, bounds);
    expect(result.bounds).toEqual({ ...bounds, h: 70 });
    expect(resize(3, 1000, 1000, false, bounds).bounds).toEqual({ ...bounds, h: 100 });
  });
});
