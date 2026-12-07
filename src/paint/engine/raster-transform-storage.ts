import { reserveRecoveryPixels } from './recovery-pixel-budget.js';
import { projectRasterAdmission } from './project-raster-cache.js';
import type { Dims, Raster, Source, Cache, Candidate, Stored, Restore } from './raster-transform-storage-types.js';

export function encodeRasterSource<C extends Raster>(canvas: C, cache?: Cache<C> | null) {
  const source = cache?.record(canvas);
  if (!source) return undefined;
  return { ...sourceMetadata(source, canvas), png: source.canvas.toDataURL('image/png') };
}

export async function encodeRecoverySource<C extends Dims>(
  canvas: C,
  cache: Cache<C> | null | undefined,
  pixels: Map<C, number>,
  encode: (layer: { canvas: C }) => Promise<{ png: Blob }>,
) {
  const source = cache?.record(canvas);
  if (!source) return undefined;
  if (!pixels.has(source.canvas)) pixels.set(source.canvas, pixels.size);
  const { png } = await encode({ canvas: source.canvas });
  return { ...sourceMetadata(source, canvas), png, pixelId: pixels.get(source.canvas) };
}

function sourceMetadata(source: Source<Dims>, canvas: Dims) {
  const { width, height } = source.canvas;
  return {
    bounds: source.bounds,
    matrix: source.matrix,
    ...(width !== canvas.width || height !== canvas.height ? { width, height } : {}),
  };
}

export function validateRasterSource(source: Candidate, width: number, height: number, recovery: boolean) {
  if (source === undefined) return;
  const b = source?.bounds;
  const sw = source?.width === undefined ? width : source.width;
  const sh = source?.height === undefined ? height : source.height;
  const m = source?.matrix;
  const png = source?.png;
  if (
    !b ||
    !Number.isSafeInteger(sw) ||
    !Number.isSafeInteger(sh) ||
    sw < 1 ||
    sh < 1 ||
    sw > 8192 ||
    sh > 8192 ||
    sw * sh > 8000000 ||
    (source.width === undefined) !== (source.height === undefined) ||
    ![b.x, b.y, b.w, b.h].every(Number.isFinite) ||
    b.x < 0 ||
    b.y < 0 ||
    b.w <= 0 ||
    b.h <= 0 ||
    b.x + b.w > sw ||
    b.y + b.h > sh ||
    !Array.isArray(m) ||
    m.length !== 6 ||
    !m.every((v) => Number.isFinite(v) && Math.abs(v) <= 1e8) ||
    (recovery
      ? !(png instanceof Blob) || png.type !== 'image/png'
      : typeof png !== 'string' || !png.startsWith('data:image/png;base64,'))
  )
    throw Error('Invalid original raster transform.');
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
      if (key !== null) pixels.set(key, canvas);
    } finally {
      if (recovery) URL.revokeObjectURL(url);
    }
  }
  if (canvas === item.canvas || canvas.width !== width || canvas.height !== height)
    throw Error('Incorrect original raster reference.');
  cache.restore(item.canvas, { canvas, bounds: source.bounds, matrix: source.matrix });
}
