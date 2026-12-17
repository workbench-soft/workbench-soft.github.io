import { validateRasterPatch, type RasterPatch } from './collaboration-raster.js';
import { createRegionPatch } from './collaboration-region.js';
import type { LiquifyCommitPatch } from './liquify-session.js';

// Bound retained run data as well as raw pixel bytes. The room encoder
// still checks the actual serialized operation length before sending.
const runOverhead = 16;

export function createLiquifyPatchCollector(width: number, height: number, maxBytes: number) {
  const pixelCount = width * height;
  if (![width, height, pixelCount * 4, maxBytes].every(Number.isSafeInteger) || width < 1 || height < 1 || maxBytes < 1)
    throw new RangeError('Invalid Liquify patch budget or dimensions.');
  let patch: RasterPatch = { pixelCount, runs: [] };
  let bytes = 0;
  return {
    add({ region, before, after }: LiquifyCommitPatch) {
      const { runs } = createRegionPatch(before, after, width, height, region);
      const size = runs.reduce((total, run) => total + run.rgba.byteLength + runOverhead, 0);
      if (bytes + size > maxBytes) throw new RangeError('Liquify patch exceeds the shared edit budget.');
      bytes += size;
      patch.runs.push(...runs);
    },
    finish() {
      patch.runs.sort((a, b) => a.start - b.start);
      validateRasterPatch(patch, pixelCount);
      return patch;
    },
    clear() {
      patch = { pixelCount, runs: [] };
      bytes = 0;
    },
  };
}
