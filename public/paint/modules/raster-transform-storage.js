// Generated from src/paint/engine/raster-transform-storage.ts. Do not edit directly.
import { recoveryRasterByteBudget, standardRasterPixels } from './raster-limits.js';
import { reserveRecoveryPixels } from './recovery-pixel-budget.js';
import { projectRasterAdmission } from './project-raster-cache.js';
import { drawProjectPng, retainedPngs } from './project-retained-png.js';
export { validateRasterSource } from './raster-transform-storage-validation.js';
export function encodeRasterSource(canvas, cache) {
  const source = cache?.record(canvas);
  if (!source) return undefined;
  const retained = retainedPngs.get(source.canvas)?.url;
  return {
    ...sourceMetadata(source, canvas),
    png: retained ?? source.canvas.toDataURL('image/png'),
    ...(retained ? { retainedSourcePng: true } : {}),
  };
}
export async function encodeRecoverySource(canvas, cache, pixels, encode) {
  const source = cache?.record(canvas);
  if (!source) return undefined;
  if (!pixels.has(source.canvas)) pixels.set(source.canvas, pixels.size);
  const raster = await encode({ canvas: source.canvas });
  return { ...sourceMetadata(source, canvas), ...raster, pixelId: pixels.get(source.canvas) };
}
function sourceMetadata(source, canvas) {
  const { width, height } = source.canvas;
  return {
    bounds: source.bounds,
    matrix: source.matrix,
    ...(width !== canvas.width || height !== canvas.height ? { width, height } : {}),
  };
}
export async function restoreRasterSource(item, source, width, height, options) {
  const { cache, pixels, recovery, newLayer, maxPixels = standardRasterPixels } = options;
  if (!source || !cache) return;
  width = source.width ?? width;
  height = source.height ?? height;
  const key = recovery && Number.isInteger(source.pixelId) ? source.pixelId : null;
  let canvas = key === null ? null : pixels.get(key);
  if (!canvas) {
    await projectRasterAdmission(pixels, maxPixels)(source.png, width, height);
    reserveRecoveryPixels(pixels, width, height, recoveryRasterByteBudget(maxPixels));
    canvas = await drawProjectPng(
      source.png,
      width,
      height,
      () => newLayer('', width, height).canvas,
      source.retainedSourcePng === true,
    );
    if (key !== null) pixels.set(key, canvas);
  }
  if (canvas === item.canvas || canvas.width !== width || canvas.height !== height)
    throw Error('Incorrect original raster reference.');
  cache.restore(item.canvas, { canvas, bounds: source.bounds, matrix: source.matrix });
}
