import { describe, expect, it } from 'vitest';
import { edgeBounds, edgeSupport } from '../../public/paint/modules/smart-edge-support.js';
import { separateSmartEdges } from '../../public/paint/modules/smart-edge-matte.js';

describe('Smart edge matte', () => {
  it('transfers faint antialiasing without leaving the original outline or carrying background', () => {
    const w = 11;
    const h = 11;
    const pixels = new Uint8ClampedArray(w * h * 4);
    const repaired = new Uint8ClampedArray(pixels.length);
    const mask = new Uint8ClampedArray(pixels.length);
    const at = (x: number, y: number) => (y * w + x) * 4;
    for (let p = 0; p < w * h; p++) {
      pixels.set([0, 0, 255, 255], p * 4);
      repaired.set([0, 0, 255, 255], p * 4);
    }
    for (let y = 2; y <= 8; y++) {
      pixels.set([255, 0, 0, 255], at(5, y));
      mask[at(5, y) + 3] = 255;
      pixels.set([64, 0, 191, 255], at(4, y));
      pixels.set([13, 0, 242, 255], at(3, y));
    }
    const nearest = edgeSupport(mask, w, h, 3);
    const result = separateSmartEdges(pixels, repaired, nearest, w, h);
    expect(result.background).toEqual(repaired);
    expect(Array.from(result.object.slice(at(4, 5), at(4, 5) + 4))).toEqual([255, 0, 0, 64]);
    expect(Array.from(result.object.slice(at(3, 5), at(3, 5) + 4))).toEqual([255, 0, 0, 13]);
    expect(result.object[at(7, 5) + 3]).toBe(0);
  });

  it('preserves a transparent gap and leaves pixels outside the bounded repair unchanged', () => {
    const w = 9;
    const h = 9;
    const data = new Uint8ClampedArray(w * h * 4);
    const mask = new Uint8ClampedArray(data.length);
    const repaired = new Uint8ClampedArray(data.length);
    for (let p = 0; p < w * h; p++) {
      data.set([30, 40, 50, 255], p * 4);
      repaired.set([30, 40, 50, 255], p * 4);
    }
    data.set([240, 200, 150, 255], (4 * w + 2) * 4);
    data.set([240, 200, 150, 255], (4 * w + 6) * 4);
    mask[(4 * w + 2) * 4 + 3] = 255;
    mask[(4 * w + 6) * 4 + 3] = 255;
    data.set([200, 210, 220, 255], 0);
    const result = separateSmartEdges(data, repaired, edgeSupport(mask, w, h, 2), w, h);
    expect(result.object[(4 * w + 4) * 4 + 3]).toBe(0);
    expect(Array.from(result.background.slice(0, 4))).toEqual([200, 210, 220, 255]);
    expect(result.count).toBe(2);
  });

  it('grows safely at document boundaries and compensates for downscaled recognition', () => {
    const result = edgeBounds({ x: 0, y: 0, w: 20, h: 20 }, 4096, 4096);
    expect(result.radius).toBe(8);
    expect(result.bounds).toEqual({ x: 0, y: 0, w: 28, h: 28 });
  });
});
