import { recoveryRasterByteBudget, standardRasterPixels } from './raster-limits.js';
import { reserveRecoveryPixels } from './recovery-pixel-budget.js';
import { projectRasterAdmission } from './project-raster-cache.js';
import { drawProjectPng, retainedPngs } from './project-retained-png.js';
import type { Dims, Raster, Source, Cache, Stored, Restore } from './raster-transform-storage-types.js';

export { validateRasterSource } from './raster-transform-storage-validation.js';

export function encodeRasterSource<C extends Raster>(canvas: C, cache?: Cache<C> | null) {
  const source = cache?.record(canvas);
  if (!source) return undefined;
  const retained = retainedPngs.get(source.canvas)?.url;
  return {
    ...sourceMetadata(source, canvas),
    png: retained ?? source.canvas.toDataURL('image/png'),
    ...(retained ? { retainedSourcePng: true } : {}),
  };
}

export async function encodeRecoverySource<C extends Dims>(
  canvas: C,
  cache: Cache<C> | null | undefined,
  pixels: Map<C, number>,
  encode: (layer: { canvas: C }) => Promise<{ png: Blob; retainedSourcePng?: boolean }>,
) {
  const source = cache?.record(canvas);
  if (!source) return undefined;
  if (!pixels.has(source.canvas)) pixels.set(source.canvas, pixels.size);
  const raster = await encode({ canvas: source.canvas });
  return { ...sourceMetadata(source, canvas), ...raster, pixelId: pixels.get(source.canvas) };
}

function sourceMetadata(source: Source<Dims>, canvas: Dims) {
  const { width, height } = source.canvas;
  return {
    bounds: source.bounds,
    matrix: source.matrix,
    ...(width !== canvas.width || height !== canvas.height ? { width, height } : {}),
  };
}

export async function restoreRasterSource(
  item: { canvas: HTMLCanvasElement },
  source: Stored | null | undefined,
  width: number,
  height: number,
  options: Restore,
) {
  const { cache, pixels, recovery, newLayer, maxPixels = standardRasterPixels } = options;
  if (!source || !cache) return;
  width = source.width ?? width;
  height = source.height ?? height;
  const key = recovery && Number.isInteger(source.pixelId) ? source.pixelId! : null;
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
