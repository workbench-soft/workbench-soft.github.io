// Generated from src/paint/engine/import-canvas.ts. Do not edit directly.
import { standardRasterPixels } from './raster-limits.js';

export function importCanvasContext(canvas) {
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw Error('Could not allocate the image canvas.');
  const { width, height } = canvas;
  if (width * height > standardRasterPixels || width > 8192 || height > 8192) {
    // Some browsers silently accept dimensions without a backing store.
    context.fillStyle = '#fff';
    context.fillRect(width - 1, height - 1, 1, 1);
    if (context.getImageData(width - 1, height - 1, 1, 1).data[3] !== 255)
      throw Error('This browser cannot allocate an image of this size.');
    context.clearRect(width - 1, height - 1, 1, 1);
  }
  return context;
}
