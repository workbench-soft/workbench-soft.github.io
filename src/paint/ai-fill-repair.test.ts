import { describe, expect, it } from 'vitest';
import { localInpaint } from '../../public/paint/modules/inpaint.js';

describe('Paint AI fill', () => {
  it('repairs a flat opaque background and does not modify the known pixels', () => {
    const w = 7,
      h = 5;
    const pixels = new Uint8ClampedArray(w * h * 4);
    const mask = new Uint8ClampedArray(pixels.length);
    for (let p = 0; p < w * h; p++) pixels.set([20, 70, 160, 255], p * 4);
    for (let y = 1; y < 4; y++)
      for (let x = 2; x < 5; x++) {
        const i = (y * w + x) * 4;
        pixels.set([250, 10, 10, 255], i);
        mask[i + 3] = 255;
      }
    const result = localInpaint(w, h, pixels, mask);
    for (let p = 0; p < w * h; p++) expect(Array.from(result.slice(p * 4, p * 4 + 4))).toEqual([20, 70, 160, 255]);
    expect(pixels[(w + 2) * 4]).toBe(250);
  });

  it('preserves transparency and rejects a selection with no available surroundings', () => {
    const pixels = new Uint8ClampedArray([0, 0, 0, 0, 255, 0, 0, 255, 0, 0, 0, 0]);
    const mask = new Uint8ClampedArray(12);
    mask[7] = 255;
    expect(Array.from(localInpaint(3, 1, pixels, mask))).toEqual(Array(12).fill(0));
    mask[3] = mask[11] = 255;
    expect(() => localInpaint(3, 1, pixels, mask)).toThrow('surrounding pixels');
  });

  it('copies an intact matching periodic texture instead of blurring it', () => {
    const w = 40,
      h = 24;
    const expected = new Uint8ClampedArray(w * h * 4);
    const mask = new Uint8ClampedArray(expected.length);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const value = x % 4 < 2 ? 30 : 220;
        expected.set([value, value, value, 255], (y * w + x) * 4);
      }
    const pixels = new Uint8ClampedArray(expected);
    for (let y = 9; y < 15; y++)
      for (let x = 17; x < 23; x++) {
        const i = (y * w + x) * 4;
        pixels.set([255, 0, 0, 255], i);
        mask[i + 3] = 255;
      }
    expect(Array.from(localInpaint(w, h, pixels, mask, true))).toEqual(Array.from(expected));
  });

  it('falls back to smooth repair when no intact donor patch fits', () => {
    const w = 5,
      h = 5;
    const pixels = new Uint8ClampedArray(w * h * 4);
    const mask = new Uint8ClampedArray(pixels.length);
    for (let p = 0; p < w * h; p++) {
      pixels.set([70, 140, 200, 255], p * 4);
      if (p !== 0) mask[p * 4 + 3] = 255;
    }
    expect(Array.from(localInpaint(w, h, pixels, mask, true))).toEqual(
      Array.from(localInpaint(w, h, pixels, mask, false)),
    );
  });
});
