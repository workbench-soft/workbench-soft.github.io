// Generated from src/paint/engine/recovery-encoder.ts. Do not edit directly.
import { retainedRecoveryPng } from './project-retained-png.js';
function encodeNativePng(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) reject(new Error('Could not encode a recovery layer.'));
      else resolve(blob);
    }, 'image/png');
  });
}
export async function encodeRecoveryRaster(canvas) {
  if (typeof CompressionStream === 'function' && typeof DecompressionStream === 'function') {
    const path = '/paint/modules/export-rgba-png.js';
    const encoder = await import(path).catch(() => null);
    const context = encoder && canvas.getContext('2d');
    if (encoder && context) {
      const png = await encoder.encodeRgbaPng(context, canvas.width, canvas.height);
      if (png) return png;
    }
  }
  return encodeNativePng(canvas);
}
export function createRecoveryEncoder(encode = encodeNativePng) {
  const pngs = new WeakMap();
  return async function encodeRecoveryLayer({ canvas, id: _id, ...metadata }) {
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
