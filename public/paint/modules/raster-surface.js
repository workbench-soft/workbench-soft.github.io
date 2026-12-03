// Generated from src/paint/engine/raster-surface.ts. Do not edit directly.
export function createRasterSurface(makeCanvas, width, height, readFrequently = false) {
  const canvas = makeCanvas();
  canvas.width = width;
  canvas.height = height;
  const context = readFrequently ? canvas.getContext('2d', { willReadFrequently: true }) : canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D context is unavailable.');
  return { canvas, context };
}

export function copyRasterSurface(makeCanvas, source, width, height, readFrequently = false) {
  const surface = createRasterSurface(makeCanvas, width, height, readFrequently);
  surface.context.drawImage(source, 0, 0);
  return surface;
}
