import { aiSelectionBounds } from './pixel-blending.js';
import { planInpaintCrop, applyInpaintPatch } from './inpaint-crop.js';
import { createRasterSurface } from './raster-surface.js';

export function prepareInpaintRegion(
  source: CanvasImageSource,
  mask: CanvasImageSource,
  selection: ImageData,
  texture: boolean,
  gemini: boolean,
  makeCanvas: () => HTMLCanvasElement,
) {
  const { width: w, height: h } = selection;
  const bounds = aiSelectionBounds(selection.data, w, h);
  if (!bounds) throw new Error('The selection is empty.');
  const geometry = planInpaintCrop(bounds, w, h, texture, gemini);
  const { x, y, width, height, cropWidth, cropHeight } = geometry;
  const crop = createRasterSurface(makeCanvas, width, height);
  const cropMask = createRasterSurface(makeCanvas, width, height);
  const sx = width / cropWidth;
  const sy = height / cropHeight;
  crop.context.drawImage(source, -x * sx, -y * sy, w * sx, h * sy);
  cropMask.context.drawImage(mask, -x * sx, -y * sy, w * sx, h * sy);
  return { bounds, geometry, crop, cropMask, sx, sy, width: w };
}

export type InpaintRegion = ReturnType<typeof prepareInpaintRegion>;

export function renderInpaintPatch(
  region: InpaintRegion,
  generated: CanvasImageSource,
  coverage: Uint8ClampedArray,
  originalContext: CanvasRenderingContext2D,
  makeCanvas: () => HTMLCanvasElement,
) {
  const { bounds, geometry, width } = region;
  const { canvas, context } = createRasterSurface(makeCanvas, bounds.width, bounds.height);
  context.drawImage(
    generated,
    geometry.x - bounds.left,
    geometry.y - bounds.top,
    geometry.cropWidth,
    geometry.cropHeight,
  );
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  const original = originalContext.getImageData(bounds.left, bounds.top, canvas.width, canvas.height);
  applyInpaintPatch(original.data, pixels.data, coverage, bounds, width);
  return original;
}
