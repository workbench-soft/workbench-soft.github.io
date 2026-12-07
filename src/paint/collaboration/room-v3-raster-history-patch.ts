import type { RasterHistoryPatch } from './room-v3-raster-history-types';
import { SharedRoomFailure } from './room-api';

export function sameRasterPatchShape(a: RasterHistoryPatch, b: RasterHistoryPatch) {
  return (
    a.pixelCount === b.pixelCount &&
    a.runs.length === b.runs.length &&
    a.runs.every((run, index) => {
      const other = b.runs[index]!;
      return run.start === other.start && run.rgba.byteLength === other.rgba.byteLength;
    })
  );
}
export function sameRasterPatch(a: RasterHistoryPatch, b: RasterHistoryPatch) {
  return (
    sameRasterPatchShape(a, b) &&
    a.runs.every((run, index) => run.rgba.every((byte, offset) => byte === b.runs[index]!.rgba[offset]))
  );
}

// Read only the changed pixels of the admitted raw surface, never the
// composited or color-corrected display. No full-canvas history copy.
export function captureRasterHistoryPatch(pixels: Uint8ClampedArray, patch: RasterHistoryPatch): RasterHistoryPatch {
  if (pixels.length !== patch.pixelCount * 4) throw new SharedRoomFailure('operation');
  return {
    pixelCount: patch.pixelCount,
    runs: patch.runs.map(({ start, rgba }) => {
      const offset = start * 4;
      if (!Number.isSafeInteger(start) || start < 0 || offset + rgba.byteLength > pixels.length)
        throw new SharedRoomFailure('operation');
      return { start, rgba: Uint8Array.from(pixels.subarray(offset, offset + rgba.byteLength)) };
    }),
  };
}
