import { describe, expect, it } from 'vitest';
import { seamRadius, matchInpaintSeam } from '../../public/paint/modules/inpaint-seam.js';

describe('Paint AI fill', () => {
  it('supports stronger or gentler edge blending and an exact off mode', () => {
    expect(seamRadius(100, 'gentle')).toBe(8);
    expect(seamRadius(100, 'auto')).toBe(15);
    expect(seamRadius(100, 'strong')).toBe(30);
    expect(seamRadius(100, 'off')).toBe(0);
    expect(seamRadius(1000, 'strong')).toBe(32);
    const original = new Uint8ClampedArray([10, 20, 30, 255, 200, 0, 0, 255, 10, 20, 30, 255]);
    const generated = new Uint8ClampedArray([80, 90, 100, 255, 120, 130, 140, 255, 80, 90, 100, 255]);
    const mask = new Uint8ClampedArray(12);
    mask[7] = 255;
    expect(Array.from(matchInpaintSeam(3, 1, original, generated, mask, 0))).toEqual([
      10, 20, 30, 255, 120, 130, 140, 255, 10, 20, 30, 255,
    ]);
  });

  it('matches the surrounding colors and tapers inward without restoring the old object', () => {
    const w = 11;
    const original = new Uint8ClampedArray(w * 4);
    const generated = new Uint8ClampedArray(w * 4);
    const mask = new Uint8ClampedArray(w * 4);
    for (let p = 0; p < w; p++) {
      const selected = p > 0 && p < w - 1;
      original.set(selected ? [255, 0, 0, 255] : [40, 50, 60, 255], p * 4);
      generated.set(selected ? [120, 130, 140, 255] : [70, 80, 90, 255], p * 4);
      if (selected) mask[p * 4 + 3] = 255;
    }
    const result = matchInpaintSeam(w, 1, original, generated, mask, 3);
    expect(Array.from(result.slice(0, 4))).toEqual([40, 50, 60, 255]);
    expect(Array.from(result.slice(4, 8))).toEqual([90, 100, 110, 255]);
    expect(Array.from(result.slice(8, 12))).toEqual([105, 115, 125, 255]);
    expect(Array.from(result.slice(12, 16))).toEqual([120, 130, 140, 255]);
    expect(Array.from(result.slice(20, 24))).toEqual([120, 130, 140, 255]);
    expect(Array.from(result.slice(40, 44))).toEqual([40, 50, 60, 255]);
    const softened = matchInpaintSeam(w, 1, original, generated, mask, 3, true);
    expect(softened[4]).toBeLessThan(result[4]);
    expect(softened[20]).toBe(120);
    expect(original[4]).toBe(255);
  });

  it('does not change alpha or borrow color from transparent surroundings', () => {
    const original = new Uint8ClampedArray([255, 0, 0, 0, 255, 0, 0, 255, 0, 255, 0, 0]);
    const generated = new Uint8ClampedArray([0, 0, 0, 255, 40, 50, 60, 128, 0, 0, 0, 255]);
    const mask = new Uint8ClampedArray(12);
    mask[7] = 255;
    expect(Array.from(matchInpaintSeam(3, 1, original, generated, mask, 3, true))).toEqual([
      255, 0, 0, 0, 40, 50, 60, 128, 0, 255, 0, 0,
    ]);
  });
});
