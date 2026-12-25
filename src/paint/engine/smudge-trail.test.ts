import { describe, expect, it } from 'vitest';
import { createSmudgeStroke } from './smudge-stroke.js';

const width = 240;
const height = 120;

/** Dark and light stripes across the path on the left, an even gray on the right. */
function stripes() {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < data.length; i += 4) {
    const x = (i / 4) % width;
    const value = x < 60 && x % 12 < 6 ? 20 : x < 60 ? 230 : 128;
    data.set([value, value, value, 255], i);
  }
  const row = (y: number, x: number) => (y * width + x) * 4;
  return {
    data,
    canvas: { width, height },
    getImageData(x: number, y: number, w: number, h: number) {
      const patch = new Uint8ClampedArray(w * h * 4);
      for (let r = 0; r < h; r++) patch.set(data.subarray(row(y + r, x), row(y + r, x + w)), r * w * 4);
      return { data: patch, width: w, height: h };
    },
    putImageData(patch: { data: Uint8ClampedArray; width: number; height: number }, x: number, y: number) {
      for (let r = 0; r < patch.height; r++)
        data.set(patch.data.subarray(r * patch.width * 4, (r + 1) * patch.width * 4), row(y + r, x));
    },
  };
}

function smudge(size: number, strength: number, end = { x: 170.5, y: 60.5 }) {
  const raster = stripes();
  const stroke = createSmudgeStroke(raster, { x: 40.5, y: 60.5 }, { size, strength, feather: 0.5 });
  stroke.move(end);
  stroke.finish();
  return raster;
}

describe('Smudge trail', () => {
  // The old step of size / 8 gave 208, 1671, 616 and 1895 levels.
  it.each([
    [16, 0.8, 80],
    [40, 0.8, 240],
    [100, 0.3, 60],
    [100, 0.8, 240],
  ])('leaves no repeated copies behind a %i px brush at strength %f', (size, strength, limit) => {
    const { data } = smudge(size, strength);
    const at = (x: number) => data[(60 * width + x) * 4];
    let ripple = 0;
    for (let x = 71; x < 130; x++) ripple += Math.abs(at(x) - at(x - 1));
    expect(ripple).toBeLessThanOrEqual(limit);
  });

  it('carries the exact color to the end at full strength', () => {
    const { data } = smudge(16, 1);
    expect(data[(60 * width + 170) * 4]).toBe(20);
  });
});
