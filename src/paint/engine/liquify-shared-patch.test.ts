import { expect, it } from 'vitest';
import { applyRasterPatch } from './collaboration-raster.js';
import { createLiquifyPatchCollector } from './liquify-shared-patch.js';

it('emits sorted full-layer runs from separated tiles and preserves exact RGBA', () => {
  const width = 130;
  const height = 4;
  const pixels = new Uint8ClampedArray(width * height * 4).fill(255);
  const collector = createLiquifyPatchCollector(width, height, 1_024);
  collector.add({
    region: { x: 128, y: 0, w: 2, h: 2 },
    before: new Uint8ClampedArray(16).fill(255),
    after: Uint8ClampedArray.of(255, 255, 255, 255, 255, 255, 255, 255, 9, 5, 2, 3, 255, 255, 255, 255),
  });
  collector.add({
    region: { x: 0, y: 0, w: 1, h: 2 },
    before: new Uint8ClampedArray(8).fill(255),
    after: Uint8ClampedArray.of(250, 20, 45, 255, 255, 255, 255, 255),
  });
  const patch = collector.finish();
  expect(patch.runs.map(({ start }) => start)).toEqual([0, 258]);
  const expected = pixels.slice();
  expected.set([250, 20, 45, 255], 0);
  expected.set([9, 5, 2, 3], 258 * 4);
  expect(applyRasterPatch(pixels, patch)).toEqual(expected);
});

it('leaves no runs for unchanged tiles and rejects a tile outside its retained budget', () => {
  const collector = createLiquifyPatchCollector(3, 1, 20);
  const before = new Uint8ClampedArray(12);
  const region = { x: 0, y: 0, w: 3, h: 1 };
  collector.add({ region, before, after: before });
  expect(collector.finish().runs).toEqual([]);
  const sparse = Uint8ClampedArray.of(0, 0, 0, 128, 0, 0, 0, 0, 2, 0, 0, 0);
  expect(() => collector.add({ region, before, after: sparse })).toThrow(/budget/);
  expect(collector.finish().runs).toEqual([]);
  const onePixel = new Uint8ClampedArray(12);
  onePixel[3] = 128;
  collector.add({ region, before, after: onePixel });
  expect(collector.finish().runs).toHaveLength(1);
  collector.clear();
  expect(collector.finish().runs).toEqual([]);
});
