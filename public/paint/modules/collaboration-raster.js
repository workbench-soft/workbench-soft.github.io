// Generated from src/paint/engine/collaboration-raster.ts. Do not edit directly.
function assertRaster(pixels) {
  if (!(pixels instanceof Uint8Array || pixels instanceof Uint8ClampedArray) || pixels.length % 4 !== 0)
    throw new TypeError('Expected RGBA pixel data.');
}
function samePixel(a, b, i) {
  return a[i] === b[i] && a[i + 1] === b[i + 1] && a[i + 2] === b[i + 2] && a[i + 3] === b[i + 3];
}
export function createRasterPatch(before, after) {
  assertRaster(before);
  assertRaster(after);
  if (before.length !== after.length) throw new RangeError('Raster dimensions changed.');
  const runs = [];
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
export function validateRasterPatch(value, pixelCount) {
  const patch = value;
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
export function applyRasterPatch(target, patch) {
  assertRaster(target);
  validateRasterPatch(patch, target.length / 4);
  for (const run of patch.runs) target.set(run.rgba, run.start * 4);
  return target;
}
export function replayRasterPatches(base, patches) {
  assertRaster(base);
  const result = new Uint8ClampedArray(base);
  for (const patch of patches) applyRasterPatch(result, patch);
  return result;
}
