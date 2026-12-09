import { describe, expect, it } from 'vitest';
import { flood } from '../paint/engine/flood-fill';
import { fillPatch, sampledColor } from '../paint/engine/paint-fill';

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

describe('Paint contiguous flood frontier', () => {
  it('keeps all pending pixels when the frontier grows and compacts', () => {
    const width = 2400;
    const height = 12;
    const data = new Uint8ClampedArray(width * height * 4).fill(255);
    for (let row = 1; row < height; row += 2) {
      for (let column = 1; column < width; column += 2) data[(row * width + column) * 4 + 3] = 0;
    }
    const mask = flood(data, width, height, 1200, 0, 0, true);
    expect(mask.every((value, index) => value === data[index * 4 + 3])).toBe(true);
  });

  it('preserves row boundaries, exclusions and the exact color tolerance', () => {
    const width = 6;
    const data = new Uint8ClampedArray(width * 2 * 4).fill(255);
    data[3] = 252;
    data[7] = 253;
    data[11] = 254;
    data[23] = 253;
    const allowed = (i: number) => i !== 3 && i !== 7 && i !== 8 && i !== 9;
    const run = (contiguous: boolean) => [...flood(data, width, 2, 1, 0, 1, contiguous, allowed)];
    expect(run(true)).toEqual([255, 255, 255, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    expect(run(false)).toEqual([255, 255, 255, 0, 0, 255, 0, 0, 0, 0, 0, 0]);
    expect(flood(data, width, 2, 3, 0, 255, true, allowed).some(Boolean)).toBe(false);
  });
});
