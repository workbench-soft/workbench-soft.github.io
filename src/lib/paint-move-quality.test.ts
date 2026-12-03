import { describe, expect, it } from 'vitest';
import { transformGeometry } from '../../public/paint/modules/transform-geometry.js';
import { uniformRepair } from '../../public/paint/modules/inpaint-uniform.js';

describe('Move geometry', () => {
  const original = { x: 10, y: 20, w: 40, h: 30 };
  const start = { x: 10, y: 20 };

  it('returns a pure translation and reports unchanged positions', () => {
    const g = { original, start, handle: -1, rotate: false };
    expect(transformGeometry(g, start, false, 100, 100).changed).toBe(false);
    const next = transformGeometry(g, { x: 20, y: 22 }, false, 100, 100);
    expect(next.matrix).toEqual([1, 0, 0, 1, 10, 2]);
    expect(next.bounds).toEqual({ ...original, x: 20, y: 22 });
    expect(g.original).toEqual(original);
  });

  it('resizes a corner while keeping the opposite corner fixed', () => {
    const g = { original, start, handle: 0, rotate: false };
    const next = transformGeometry(g, { x: 15, y: 25 }, false, 100, 100);
    expect(next.bounds).toEqual({ x: 15, y: 25, w: 35, h: 25 });
  });

  it('rotates about the center', () => {
    const g = { original, start: { x: 40, y: 35 }, handle: -1, rotate: true };
    const next = transformGeometry(g, { x: 30, y: 45 }, false, 100, 100);
    expect(next.angle).toBeCloseTo(Math.PI / 2);
    const [a, b, c, d, e, f] = next.matrix;
    expect(a * 30 + c * 35 + e).toBeCloseTo(30);
    expect(b * 30 + d * 35 + f).toBeCloseTo(35);
  });
});

describe('Uniform background fast path', () => {
  const bg = [20, 40, 60, 255];
  const fg = [255, 0, 0, 255];
  const mask = Uint8ClampedArray.from([0, 0, 0, 0, 0, 0, 0, 255, 0, 0, 0, 0]);

  it('fills only the masked area exactly without mutating the original', () => {
    const pixels = Uint8ClampedArray.from([...bg, ...fg, ...bg]);
    expect([...uniformRepair(pixels, mask)!]).toEqual([...bg, ...bg, ...bg]);
    expect([...pixels]).toEqual([...bg, ...fg, ...bg]);
  });

  it('rejects gradients and a fully masked image', () => {
    const pixels = Uint8ClampedArray.from([...bg, ...fg, 21, 40, 60, 255]);
    expect(uniformRepair(pixels, mask)).toBeNull();
    expect(uniformRepair(pixels, new Uint8ClampedArray(12).fill(255))).toBeNull();
  });
});
