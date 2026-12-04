import { describe, expect, it } from 'vitest';
import { fillPatch, sampledColor } from '../../public/paint/modules/paint-fill.js';

describe('Paint fill and eyedropper', () => {
  const white = new Uint8ClampedArray(5 * 4).fill(255);
  const selection = { x: 0, y: 0, w: 5, h: 1 };
  const coverage = new Uint8ClampedArray([0, 0, 0, 255, 0, 0, 0, 128, 0, 0, 0, 0, 0, 0, 0, 255, 0, 0, 0, 255]);

  it('does not cross unselected pixels in contiguous mode', () => {
    const patch = fillPatch(white, 5, 1, 0, 0, 0, true, '#ff0000', selection, coverage);
    expect(patch?.bounds).toEqual({ x: 0, y: 0, w: 2, h: 1 });
    expect(patch?.pixels).toEqual(new Uint8ClampedArray([255, 0, 0, 255, 255, 0, 0, 255]));
  });

  it('fills disconnected selected islands only in global mode', () => {
    const patch = fillPatch(white, 5, 1, 0, 0, 0, false, '#ff0000', selection, coverage);
    expect(patch?.bounds).toEqual(selection);
    expect(Array.from(patch?.pixels ?? []).filter((_, i) => i % 4 === 3)).toEqual([255, 255, 0, 255, 255]);
    expect(fillPatch(white, 5, 1, 2, 0, 0, false, '#ff0000', selection, coverage)).toBeNull();
  });

  it('honors a cropped selection origin and rejects seeds outside it', () => {
    const limit = { x: 2, y: 0, w: 2, h: 1 };
    const cropped = new Uint8ClampedArray(8).fill(255);
    expect(fillPatch(white, 5, 1, 2, 0, 0, true, '#000000', limit, cropped)?.bounds).toEqual(limit);
    expect(fillPatch(white, 5, 1, 1, 0, 0, true, '#000000', limit, cropped)).toBeNull();
  });

  it('samples visible RGB but ignores transparent pixels', () => {
    expect(sampledColor(new Uint8ClampedArray([10, 20, 30, 128]))).toBe('#0a141e');
    expect(sampledColor(new Uint8ClampedArray([10, 20, 30, 0]))).toBeNull();
  });
});
