import { describe, expect, it } from 'vitest';
import {
  applyRasterPatch,
  createRasterPatch,
  replayRasterPatches,
} from '../../public/paint/modules/collaboration-raster.js';

function raster(...pixels: number[]) {
  return new Uint8ClampedArray(pixels);
}

describe('Paint collaborative raster patches', () => {
  it('encodes only changed pixels in contiguous runs and copies their bytes', () => {
    const base = new Uint8ClampedArray(16);
    const edited = raster(255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 0, 0, 0, 0, 255, 255);
    const patch = createRasterPatch(base, edited);
    expect(patch.runs).toEqual([
      { start: 0, rgba: new Uint8Array([255, 0, 0, 255, 0, 255, 0, 255]) },
      { start: 3, rgba: new Uint8Array([0, 0, 255, 255]) },
    ]);
    edited.fill(0);
    expect(replayRasterPatches(base, [patch])).toEqual(
      raster(255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 0, 0, 0, 0, 255, 255),
    );
    expect(base).toEqual(new Uint8ClampedArray(16));
  });

  it('preserves concurrent disjoint edits regardless of their order', () => {
    const base = new Uint8ClampedArray(12);
    const a = createRasterPatch(base, raster(255, 0, 0, 255, 0, 0, 0, 0, 0, 0, 0, 0));
    const b = createRasterPatch(base, raster(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 255, 255));
    const expected = raster(255, 0, 0, 255, 0, 0, 0, 0, 0, 0, 255, 255);
    expect(replayRasterPatches(base, [a, b])).toEqual(expected);
    expect(replayRasterPatches(base, [b, a])).toEqual(expected);
    expect(replayRasterPatches(base, [b])).toEqual(raster(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 255, 255));
  });

  it('uses the supplied operation order for overlapping absolute pixel edits', () => {
    const base = raster(0, 0, 0, 0);
    const red = raster(255, 0, 0, 255);
    const green = raster(0, 255, 0, 128);
    const a = createRasterPatch(base, red);
    const b = createRasterPatch(base, green);
    expect(replayRasterPatches(base, [a, b])).toEqual(green);
    expect(replayRasterPatches(base, [b, a])).toEqual(red);
    expect(replayRasterPatches(base, [b])).toEqual(green);
  });

  it('captures erasing and alpha-only changes', () => {
    const base = raster(255, 0, 0, 255, 0, 255, 0, 255);
    const edited = raster(0, 0, 0, 0, 0, 255, 0, 128);
    expect(replayRasterPatches(base, [createRasterPatch(base, edited)])).toEqual(edited);
    expect(createRasterPatch(base, base).runs).toEqual([]);
  });

  it('rejects mismatched dimensions and malformed runs before touching the target', () => {
    const target = new Uint8ClampedArray(8);
    const rgba = new Uint8Array([255, 0, 0, 255]);
    expect(() => createRasterPatch(target, raster(0, 0, 0, 0))).toThrow();
    expect(() => applyRasterPatch(target, { pixelCount: 1, runs: [] })).toThrow();
    expect(() =>
      applyRasterPatch(target, {
        pixelCount: 2,
        runs: [
          { start: 0, rgba },
          { start: 2, rgba },
        ],
      }),
    ).toThrow();
    expect(() =>
      applyRasterPatch(target, {
        pixelCount: 2,
        runs: [
          { start: 0, rgba },
          { start: 0, rgba },
        ],
      }),
    ).toThrow();
    expect(target).toEqual(new Uint8ClampedArray(8));
  });
});
