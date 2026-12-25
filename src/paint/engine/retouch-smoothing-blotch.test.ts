import { describe, expect, it } from 'vitest';
import { applySmoothingDab, smoothingHalo } from './retouch-smoothing.js';

const side = 120;
type Shade = (x: number, y: number) => number;
const pores: Shade = (x, y) => ((Math.imul(x * 374761393 + y * 668265263, 1274126177) >>> 16) % 17) - 8;
const blotches: Shade = (x, y) => 8 * Math.sin(x / 4) * Math.sin(y / 4);

/** Like the ImageData of a canvas, its size is not an own property. */
class CanvasPatch {
  constructor(readonly data: Uint8ClampedArray) {}
  get width() {
    return side;
  }
  get height() {
    return side;
  }
}
function skin(shade: Shade) {
  const data = new Uint8ClampedArray(side * side * 4);
  for (let p = 0; p < side * side; p++) {
    const value = 150 + shade(p % side, Math.floor(p / side));
    data.set([value, value, value, 255], p * 4);
  }
  return new CanvasPatch(data);
}
/** Several dabs on one spot, as a slow stroke lays them down. */
function smooth(shade: Shade, strength: number, dabs = 4) {
  const patch = skin(shade);
  for (let i = 0; i < dabs; i++) applySmoothingDab(patch, { x: 60.5, y: 60.5, size: 64, feather: 0, strength });
  return patch;
}
const at = (patch: ReturnType<typeof skin>, x: number, y: number) => patch.data[(y * side + x) * 4];

/** Contrast of single pixels, and of 5 x 5 means against the flat tone. */
function measure(patch: ReturnType<typeof skin>) {
  let fine = 0;
  let broad = 0;
  for (let y = 45; y < 75; y++) {
    for (let x = 45; x < 75; x++) {
      fine += Math.abs(at(patch, x, y) - at(patch, x + 1, y));
      let mean = 0;
      for (let n = 0; n < 25; n++) mean += at(patch, x - 2 + (n % 5), y - 2 + Math.floor(n / 5)) / 25;
      broad += Math.abs(mean - 150);
    }
  }
  return { fine, broad };
}

describe('Paint R05g smoothing with a large brush', () => {
  it('evens blotches out and keeps the pores', () => {
    const shade: Shade = (x, y) => pores(x, y) + blotches(x, y);
    const before = measure(skin(shade));
    const after = measure(smooth(shade, 0.5));
    expect(after.broad / before.broad).toBeLessThan(0.6);
    expect(after.fine / before.fine).toBeGreaterThan(0.7);
  });

  it('does not weave a pattern into fine texture at full strength', () => {
    const before = measure(skin(pores));
    expect(measure(smooth(pores, 1, 10)).fine / before.fine).toBeLessThan(1.05);
  });

  it('keeps the shape of a soft shadow and a hard edge', () => {
    const slope: Shade = (x) => (x - 60) * 0.8;
    const shaded = smooth(slope, 1);
    for (let x = 34; x < 87; x++) expect(Math.abs(at(shaded, x, 60) - (150 + slope(x, 60)))).toBeLessThan(2);
    const edge: Shade = (x) => (x < 60 ? 0 : 90);
    const [cut, clean] = [smooth(edge, 1), skin(edge)];
    for (let x = 30; x < 90; x++) expect(Math.abs(at(cut, x, 60) - at(clean, x, 60)), `${x}`).toBeLessThan(5);
  });

  it('reads more around the brush only when it is large', () => {
    expect([8, 16, 64, 200].map(smoothingHalo)).toEqual([1, 1, 20, 64]);
  });
});
