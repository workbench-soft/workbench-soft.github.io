import { createRasterPatch, type RasterBytes, type RasterPatch, type RasterRun } from './collaboration-raster.js';
import type { DirtyRegion } from './dirty-region.js';

// Inputs are cropped ImageData buffers, not full-layer copies.
export function createRegionPatch(
  before: RasterBytes,
  after: RasterBytes,
  width: number,
  height: number,
  region: DirtyRegion,
): RasterPatch {
  const { x, y, w, h } = region;
  if (
    ![width, height, x, y, w, h].every(Number.isSafeInteger) ||
    width < 1 ||
    height < 1 ||
    !Number.isSafeInteger(width * height * 4) ||
    x < 0 ||
    y < 0 ||
    w < 1 ||
    h < 1 ||
    w > width - x ||
    h > height - y
  )
    throw new RangeError('Invalid dirty region.');
  if (
    !(before instanceof Uint8Array || before instanceof Uint8ClampedArray) ||
    !(after instanceof Uint8Array || after instanceof Uint8ClampedArray) ||
    before.length !== w * h * 4 ||
    after.length !== before.length
  )
    throw new RangeError('Dirty region buffers do not match.');

  const runs: RasterRun[] = [];
  for (let row = 0; row < h; row++) {
    const start = row * w * 4;
    const end = start + w * 4;
    const patch = createRasterPatch(before.subarray(start, end), after.subarray(start, end));
    const offset = (y + row) * width + x;
    for (const run of patch.runs) runs.push({ start: offset + run.start, rgba: run.rgba });
  }
  return { pixelCount: width * height, runs };
}
