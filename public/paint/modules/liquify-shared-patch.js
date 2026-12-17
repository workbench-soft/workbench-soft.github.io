// Generated from src/paint/engine/liquify-shared-patch.ts. Do not edit directly.
import { validateRasterPatch } from './collaboration-raster.js';
import { createRegionPatch } from './collaboration-region.js';
const runOverhead = 16;
export function createLiquifyPatchCollector(width, height, maxBytes) {
  const pixelCount = width * height;
  if (![width, height, pixelCount * 4, maxBytes].every(Number.isSafeInteger) || width < 1 || height < 1 || maxBytes < 1)
    throw new RangeError('Invalid Liquify patch budget or dimensions.');
  let patch = { pixelCount, runs: [] };
  let bytes = 0;
  return {
    add({ region, before, after }) {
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
