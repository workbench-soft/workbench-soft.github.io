// Sparse, absolute RGBA patches for ordered replay. A CRDT supplies the operation order.

export type RasterBytes = Uint8Array | Uint8ClampedArray;
export type RasterRun = { start: number; rgba: Uint8Array };
export type RasterPatch = { pixelCount: number; runs: RasterRun[] };

function assertRaster(pixels: unknown): asserts pixels is RasterBytes {
  if (!(pixels instanceof Uint8Array || pixels instanceof Uint8ClampedArray) || pixels.length % 4 !== 0)
    throw new TypeError('Expected RGBA pixel data.');
}

function samePixel(a: RasterBytes, b: RasterBytes, i: number) {
  return a[i] === b[i] && a[i + 1] === b[i + 1] && a[i + 2] === b[i + 2] && a[i + 3] === b[i + 3];
}

// Each run contains only whole pixels that changed; the source arrays remain untouched.
export function createRasterPatch(before: RasterBytes, after: RasterBytes): RasterPatch {
  assertRaster(before);
  assertRaster(after);
  if (before.length !== after.length) throw new RangeError('Raster dimensions changed.');
  const runs: RasterRun[] = [];
  let start = -1;
  for (let i = 0; i < after.length; i += 4) {
    if (!samePixel(before, after, i)) {
      if (start === -1) start = i;
    } else if (start !== -1) {
      runs.push({ start: start / 4, rgba: Uint8Array.from(after.subarray(start, i)) });
      start = -1;
    }
  }
  if (start !== -1) runs.push({ start: start / 4, rgba: Uint8Array.from(after.subarray(start)) });
  return { pixelCount: after.length / 4, runs };
}

// Validate every run before mutating the target, including remotely supplied patches.
export function validateRasterPatch(value: unknown, pixelCount: number): asserts value is RasterPatch {
  const patch = value as RasterPatch | null | undefined;
  if (
    !patch ||
    !Number.isSafeInteger(pixelCount) ||
    pixelCount < 1 ||
    patch.pixelCount !== pixelCount ||
    !Array.isArray(patch.runs)
  )
    throw new RangeError('Patch does not match the raster.');
  let end = 0;
  for (const run of patch.runs) {
    if (
      !run ||
      !Number.isSafeInteger(run.start) ||
      run.start < end ||
      !(run.rgba instanceof Uint8Array) ||
      run.rgba.length === 0 ||
      run.rgba.length % 4 !== 0
    )
      throw new RangeError('Invalid raster patch run.');
    end = run.start + run.rgba.length / 4;
    if (end > patch.pixelCount) throw new RangeError('Raster patch exceeds bounds.');
  }
}

export function applyRasterPatch<T extends RasterBytes>(target: T, patch: unknown): T {
  assertRaster(target);
  validateRasterPatch(patch, target.length / 4);
  for (const run of patch.runs) target.set(run.rgba, run.start * 4);
  return target;
}

// Removing a local operation and replaying preserves all other operations.
export function replayRasterPatches(base: RasterBytes, patches: Iterable<RasterPatch>) {
  assertRaster(base);
  const result = new Uint8ClampedArray(base);
  for (const patch of patches) applyRasterPatch(result, patch);
  return result;
}
