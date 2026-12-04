import { validateRasterPatch } from '../../../public/paint/modules/collaboration-raster.js';

export type RasterPatch = { pixelCount: number; runs: { start: number; rgba: Uint8Array }[] };
export type Operation = { layerId: string; patch: RasterPatch };

export const maxPixels = 8_000_000;

export function validateOperation(operation: Operation) {
  if (!operation || typeof operation.layerId !== 'string' || !operation.layerId || operation.layerId.length > 128)
    throw new TypeError('Invalid shared layer ID.');
  const patch = operation.patch;
  if (!patch || patch.pixelCount > maxPixels) throw new RangeError('Invalid shared raster size.');
  validateRasterPatch(patch, patch.pixelCount);
}

export function copyPatch(patch: RasterPatch): RasterPatch {
  return {
    pixelCount: patch.pixelCount,
    runs: patch.runs.map(({ start, rgba }) => ({ start, rgba: new Uint8Array(rgba) })),
  };
}
