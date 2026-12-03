import { describe, expect, it } from 'vitest';
import { applyCloneCoverage } from '../../public/paint/modules/clone-stamp.js';

const region = { x: 0, y: 0, w: 12, h: 8 };
const source = new Uint8ClampedArray(region.w * region.h * 4);
for (let i = 0; i < source.length; i += 4) {
  source.set([30, 120, 200, 128], i);
}

function empty() {
  return new Uint8ClampedArray(source.length);
}

describe('Paint clone stamp pixel fidelity', () => {
  it('preserves source color and alpha at the center and softens the edge', () => {
    const pixels = empty();
    const point = { x: 5.5, y: 3.5 };
    expect(applyCloneCoverage(pixels, source, region, point, point, 6, 1)).toBe(true);
    const center = (3 * region.w + 5) * 4;
    const edge = (3 * region.w + 8) * 4;
    expect(Array.from(pixels.slice(center, center + 4))).toEqual([30, 120, 200, 128]);
    expect(pixels[edge + 3]).toBeGreaterThan(0);
    expect(pixels[edge + 3]).toBeLessThan(128);
    expect(pixels[3]).toBe(0);
    const before = pixels.slice();
    expect(applyCloneCoverage(pixels, source, region, point, point, 6, 1)).toBe(false);
    expect(pixels).toEqual(before);
  });

  it('produces identical pixels for a single or densely sampled straight segment', () => {
    const sparse = empty();
    const dense = empty();
    const start = { x: 2.5, y: 3.5 };
    const end = { x: 9.5, y: 3.5 };
    applyCloneCoverage(sparse, source, region, start, end, 5, 0.7);
    for (let x = start.x; x < end.x; x += 0.5) {
      applyCloneCoverage(dense, source, region, { x, y: start.y }, { x: x + 0.5, y: start.y }, 5, 0.7);
    }
    expect(dense).toEqual(sparse);
  });

  it('does not write transparent source pixels or change the immutable sample', () => {
    const pixels = empty();
    const transparent = source.slice();
    transparent[3] = 0;
    const original = transparent.slice();
    const point = { x: 0.5, y: 0.5 };
    applyCloneCoverage(pixels, transparent, region, point, point, 4, 0);
    expect(Array.from(pixels.slice(0, 4))).toEqual([0, 0, 0, 0]);
    expect(transparent).toEqual(original);
  });
});
