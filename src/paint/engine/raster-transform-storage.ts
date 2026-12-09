import { reserveRecoveryPixels } from './recovery-pixel-budget.js';
import { projectRasterAdmission } from './project-raster-cache.js';
import { prepareRetainedPng, retainedPngs } from './project-retained-png.js';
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
  const { cache, pixels, recovery, newLayer } = options;
  if (!source || !cache) return;
  width = source.width ?? width;
  height = source.height ?? height;
  const key = recovery && Number.isInteger(source.pixelId) ? source.pixelId! : null;
  let canvas = key === null ? null : pixels.get(key);
  if (!canvas) {
    await projectRasterAdmission(pixels)(source.png, width, height);
    reserveRecoveryPixels(pixels, width, height);
    const bitmap = new Image();
    const url = recovery ? URL.createObjectURL(source.png as Blob) : (source.png as string);
    try {
      bitmap.src = url;
      await bitmap.decode();
      if (bitmap.naturalWidth !== width || bitmap.naturalHeight !== height)
        throw Error('Incorrect original raster size.');
      canvas = newLayer('', width, height).canvas;
      canvas.getContext('2d')!.drawImage(bitmap, 0, 0);
      if (source.retainedSourcePng === true) retainedPngs.set(canvas, await prepareRetainedPng(source.png));
      if (key !== null) pixels.set(key, canvas);
    } finally {
      if (recovery) URL.revokeObjectURL(url);
    }
  }
  if (canvas === item.canvas || canvas.width !== width || canvas.height !== height)
    throw Error('Incorrect original raster reference.');
  cache.restore(item.canvas, { canvas, bounds: source.bounds, matrix: source.matrix });
}
