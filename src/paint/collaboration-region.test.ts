import { describe, expect, it } from 'vitest';
import { applyRasterPatch } from '../../public/paint/modules/collaboration-raster.js';
import { createRegionPatch } from '../../public/paint/modules/collaboration-region.js';

describe('Paint collaborative dirty regions', () => {
  it('maps cropped pixels to the correct full-layer positions without touching the gaps', () => {
    const before = new Uint8ClampedArray(16);
    const after = new Uint8ClampedArray(16).fill(255);
    const patch = createRegionPatch(before, after, 5, 4, { x: 2, y: 1, w: 2, h: 2 });
    expect(patch.pixelCount).toBe(20);
    expect(patch.runs.map((run) => run.start)).toEqual([7, 12]);
    const target = new Uint8ClampedArray(80).fill(12);
    applyRasterPatch(target, patch);
    for (let i = 0; i < 20; i++) {
      expect(target[i * 4]).toBe([7, 8, 12, 13].includes(i) ? 255 : 12);
    }
  });

  it('accepts a single changed pixel on a large document without allocating a full layer', () => {
    const before = new Uint8ClampedArray(4);
    const after = new Uint8ClampedArray([255, 0, 0, 255]);
    const patch = createRegionPatch(before, after, 8192, 8192, { x: 8191, y: 8191, w: 1, h: 1 });
    expect(patch.runs).toEqual([{ start: 8192 * 8192 - 1, rgba: new Uint8Array(after) }]);
    expect(createRegionPatch(before, before, 8192, 8192, { x: 0, y: 0, w: 1, h: 1 }).runs).toEqual([]);
  });

  it('rejects regions outside the layer and mismatched cropped buffers', () => {
    const pixels = new Uint8ClampedArray(4);
    expect(() => createRegionPatch(pixels, pixels, 4, 4, { x: 4, y: 0, w: 1, h: 1 })).toThrow();
    expect(() => createRegionPatch(pixels, pixels, 4, 4, { x: 0, y: 0, w: 2, h: 1 })).toThrow();
    expect(() => createRegionPatch(pixels, pixels, 4, 4, { x: 0.5, y: 0, w: 1, h: 1 })).toThrow();
  });
});
