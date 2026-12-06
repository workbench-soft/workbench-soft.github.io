import { renderLayersToCanvas } from './layer-compositor.js';
import { renderColorCorrection } from './color-correction-raster.js';
import { correctionMaskTile } from './color-correction-mask-tiles.js';
import type { CorrectionMask } from './color-correction-mask.js';
import type { CorrectionRecipe } from './color-correction-advanced-types.js';
import type { CorrectableLayer } from './color-correction-layer.js';
import type { DirtyRegion } from './dirty-region.js';

type Layer = CorrectableLayer & {
  visible: boolean;
  opacity: number;
  blend: GlobalCompositeOperation;
  canvas: HTMLCanvasElement;
};
type Size = { width: number; height: number };
export const correctionTilePixels = 65_536;

export function correctionRegion(size: Size, region: DirtyRegion | null): DirtyRegion {
  if (!region) return { x: 0, y: 0, w: size.width, h: size.height };
  const x = Math.max(0, Math.min(size.width, Math.floor(region.x)));
  const y = Math.max(0, Math.min(size.height, Math.floor(region.y)));
  return {
    x,
    y,
    w: Math.max(0, Math.min(size.width, Math.ceil(region.x + region.w)) - x),
    h: Math.max(0, Math.min(size.height, Math.ceil(region.y + region.h)) - y),
  };
}

function drawCorrected(
  display: CanvasRenderingContext2D,
  layer: Layer,
  region: DirtyRegion,
  recipe: CorrectionRecipe,
  makeCanvas: () => HTMLCanvasElement,
  mask?: CorrectionMask,
) {
  const source = layer.canvas.getContext('2d');
  if (!source) throw new Error('Correction canvas unavailable.');
  const { x, y, w, h } = region;
  const rows = Math.max(1, Math.min(h, Math.floor(correctionTilePixels / w)));
  const scratch = makeCanvas();
  scratch.width = w;
  scratch.height = rows;
  const ctx = scratch.getContext('2d');
  if (!ctx) throw new Error('Correction canvas unavailable.');
  let output = new Uint8ClampedArray(w * rows * 4);
  for (let offset = 0; offset < h; offset += rows) {
    const count = Math.min(rows, h - offset);
    const tile = source.getImageData(x, y + offset, w, count);
    if (output.length !== tile.data.length) output = new Uint8ClampedArray(tile.data.length);
    const coverage = mask ? correctionMaskTile(mask, { x, y: y + offset, w, h: count }) : undefined;
    renderColorCorrection(tile.data, recipe, coverage, output);
    tile.data.set(output);
    ctx.putImageData(tile, 0, 0);
    display.drawImage(scratch, 0, 0, w, count, x, y + offset, w, count);
  }
}

export function renderCorrectionLayers(
  display: CanvasRenderingContext2D,
  size: Size,
  layers: readonly Layer[],
  makeCanvas: () => HTMLCanvasElement,
  dirty: DirtyRegion | null = null,
) {
  if (!layers.some((layer) => layer.visible && layer.colorCorrection?.enabled))
    return renderLayersToCanvas(display, size, layers, dirty);
  const region = correctionRegion(size, dirty);
  if (!region.w || !region.h) return;
  return renderLayersToCanvas(display, size, layers, region, (layer) => {
    if (!layer.colorCorrection?.enabled) return false;
    const correction = layer.colorCorrection;
    drawCorrected(
      display,
      layer,
      region,
      correction.recipe,
      makeCanvas,
      correction.version === 2 ? correction.mask : undefined,
    );
    return true;
  });
}
