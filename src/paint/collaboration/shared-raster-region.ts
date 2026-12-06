import type * as Y from 'yjs';
import { maxPixels, validateOperation, type Operation } from './shared-raster-operation';

export function createSharedRasterRegionRenderer(operations: Y.Array<Operation>) {
  // Replay a cropped immutable base, not the current displayed canvas. This also
  // reconstructs pixels when a remote or local undo removes an operation.
  function renderRegion(
    layerId: string,
    base: Uint8ClampedArray,
    width: number,
    height: number,
    region: { x: number; y: number; w: number; h: number },
  ) {
    const { x, y, w, h } = region;
    if (
      ![width, height, x, y, w, h].every(Number.isSafeInteger) ||
      width < 1 ||
      height < 1 ||
      width * height > maxPixels ||
      x < 0 ||
      y < 0 ||
      w < 1 ||
      h < 1 ||
      x + w > width ||
      y + h > height ||
      base.length !== w * h * 4
    )
      throw new RangeError('Invalid shared raster region.');
    const result = new Uint8ClampedArray(base);
    for (const operation of operations.toArray()) {
      validateOperation(operation);
      if (operation.layerId !== layerId) continue;
      if (operation.patch.pixelCount !== width * height) throw new RangeError('Patch does not match the raster.');
      for (const run of operation.patch.runs) {
        const end = run.start + run.rgba.length / 4;
        const firstRow = Math.max(y, Math.floor(run.start / width));
        const lastRow = Math.min(y + h - 1, Math.floor((end - 1) / width));
        for (let row = firstRow; row <= lastRow; row++) {
          const left = row * width + x;
          const start = Math.max(left, run.start);
          const stop = Math.min(left + w, end);
          if (start >= stop) continue;
          const offset = ((row - y) * w + start - left) * 4;
          result.set(run.rgba.subarray((start - run.start) * 4, (stop - run.start) * 4), offset);
        }
      }
    }
    return result;
  }

  return renderRegion;
}
