import { copyRasterSurface, createRasterSurface } from './raster-surface.js';
import { extendTransparentRgb } from './upscale-alpha.js';

export function prepareSeedInput(makeCanvas: () => HTMLCanvasElement, image: HTMLCanvasElement) {
  const before = copyRasterSurface(makeCanvas, image, image.width, image.height);
  const input = createRasterSurface(makeCanvas, image.width, image.height);
  const pixels = before.context.getImageData(0, 0, image.width, image.height);
  const hasTransparency = !extendTransparentRgb(pixels.data, image.width, image.height);
  if (hasTransparency) {
    for (let i = 3; i < pixels.data.length; i += 4) pixels.data[i] = 255;
  }
  input.context.putImageData(pixels, 0, 0);
  return { original: before.canvas, input: input.canvas, hasTransparency };
}

export function renderSeedResult(
  makeCanvas: () => HTMLCanvasElement,
  bitmap: ImageBitmap,
  original: HTMLCanvasElement,
  hasTransparency: boolean,
) {
  const result = createRasterSurface(makeCanvas, bitmap.width, bitmap.height);
  result.context.drawImage(bitmap, 0, 0);
  if (hasTransparency) {
    result.context.globalCompositeOperation = 'destination-in';
    result.context.imageSmoothingQuality = 'high';
    result.context.drawImage(original, 0, 0, result.canvas.width, result.canvas.height);
    result.context.globalCompositeOperation = 'source-over';
  }
  return result.canvas;
}
