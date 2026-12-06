import { createRasterSurface } from './raster-surface.js';

export function sampleSmartSource(
  source: CanvasImageSource,
  width: number,
  height: number,
  makeCanvas: () => HTMLCanvasElement,
) {
  const surface = createRasterSurface(makeCanvas, width, height, true);
  surface.context.drawImage(source, 0, 0, width, height);
  return surface.context.getImageData(0, 0, width, height).data;
}

export function smartMaskSurface(
  coverage: Uint8Array,
  width: number,
  height: number,
  makeCanvas: () => HTMLCanvasElement,
) {
  const surface = createRasterSurface(makeCanvas, width, height);
  const pixels = surface.context.createImageData(width, height);
  for (let i = 0; i < coverage.length; i++) pixels.data[i * 4 + 3] = coverage[i];
  surface.context.putImageData(pixels, 0, 0);
  return surface.canvas;
}
