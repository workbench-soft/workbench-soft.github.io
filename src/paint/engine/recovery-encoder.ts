import { retainedRecoveryPng } from './project-retained-png.js';

function encodeNativePng(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) reject(new Error('Could not encode a recovery layer.'));
      else resolve(blob);
    }, 'image/png');
  });
}

export async function encodeRecoveryRaster(canvas: HTMLCanvasElement) {
  if (typeof CompressionStream === 'function' && typeof DecompressionStream === 'function') {
    const path = '/paint/modules/export-rgba-png.js';
    const encoder: typeof import('./export-rgba-png.js') | null = await import(path).catch(() => null);
    const context = encoder && canvas.getContext('2d');
    if (encoder && context) {
      const png = await encoder.encodeRgbaPng(context, canvas.width, canvas.height);
      if (png) return png;
    }
  }
  return encodeNativePng(canvas);
}

// Cache compressed copy-on-write canvases. Failed encodes may be retried.
export function createRecoveryEncoder(encode = encodeNativePng) {
  const pngs = new WeakMap<HTMLCanvasElement, Promise<Blob>>();
  return async function encodeRecoveryLayer<T extends { canvas: HTMLCanvasElement; id?: number }>({
    canvas,
    id: _id,
    ...metadata
  }: T) {
    const retained = retainedRecoveryPng(canvas);
    if (retained) return { ...metadata, png: await retained, retainedSourcePng: true };
    let png = pngs.get(canvas);
    if (!png) {
      png = encode(canvas);
      pngs.set(canvas, png);
    }
    try {
      return { ...metadata, png: await png };
    } catch (error) {
      pngs.delete(canvas);
      throw error;
    }
  };
}
