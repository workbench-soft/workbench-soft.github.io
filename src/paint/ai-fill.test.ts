import { describe, expect, it } from 'vitest';
import { aiSelectionBounds, samePixels, blendMaskedPixel } from '../../public/paint/modules/pixel-blending.js';

describe('Paint AI fill', () => {
  it('finds the exact selection including partially covered edge pixels', () => {
    const mask = new Uint8ClampedArray(4 * 3 * 4);
    expect(aiSelectionBounds(mask, 4, 3)).toBeNull();
    mask[(1 * 4 + 1) * 4 + 3] = 255;
    mask[(2 * 4 + 3) * 4 + 3] = 1;
    expect(aiSelectionBounds(mask, 4, 3)).toEqual({ left: 1, top: 1, width: 3, height: 2 });
  });

  it('leaves unselected pixels intact and replaces selected pixels', () => {
    const original = new Uint8ClampedArray([10, 20, 30, 255, 60, 70, 80, 255]);
    const generated = new Uint8ClampedArray([200, 100, 0, 255, 255, 0, 100, 255]);
    blendMaskedPixel(original, 0, generated, 0, 0);
    blendMaskedPixel(original, 4, generated, 4, 1);
    expect(Array.from(original)).toEqual([10, 20, 30, 255, 255, 0, 100, 255]);
  });

  it('blends partial coverage using alpha rather than adding a dark fringe', () => {
    const original = new Uint8ClampedArray([0, 0, 0, 0]);
    const generated = new Uint8ClampedArray([200, 100, 50, 255]);
    blendMaskedPixel(original, 0, generated, 0, 0.5);
    expect(Array.from(original)).toEqual([200, 100, 50, 128]);
  });

  it('detects changes to the image or selection while waiting', () => {
    expect(samePixels(new Uint8Array([0, 1]), new Uint8Array([0, 1]))).toBe(true);
    expect(samePixels(new Uint8Array([0, 1]), new Uint8Array([1, 1]))).toBe(false);
    expect(samePixels(new Uint8Array([0]), new Uint8Array([0, 1]))).toBe(false);
  });
});
