import { renderLayersToCanvas } from './layer-compositor.js';
import { createCorrectionDisplayPreparer } from './color-correction-display-prep.js';
import { correctionRecords } from './color-correction-stack-ops.js';
import { renderCorrectionRecordPreview, renderCorrectionRecordTile } from './color-correction-stack-render.js';
import { hasEnabledCorrection } from './color-correction-stack-ops.js';
import type { CorrectionRecord } from './color-correction-stack.js';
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
export { renderCorrectionRecordPreview, correctionRecords };
export { correctionMaskPreview } from './color-correction-mask-preview.js';
export { captureCorrectionSelectionAlpha } from './color-correction-selection-capture.js';
export {
  upsertCorrectionRecord,
  removeCorrectionRecord,
  reorderCorrectionRecord,
} from './color-correction-stack-ops.js';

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
  records: readonly CorrectionRecord[],
  makeCanvas: () => HTMLCanvasElement,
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
    renderCorrectionRecordTile(tile.data, records, { x, y: y + offset, w, h: count }, output);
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
  if (!layers.some((layer) => layer.visible && hasEnabledCorrection(layer.colorCorrection)))
    return renderLayersToCanvas(display, size, layers, dirty);
  const region = correctionRegion(size, dirty);
  if (!region.w || !region.h) return;
  return renderLayersToCanvas(display, size, layers, region, (layer) => {
    if (!hasEnabledCorrection(layer.colorCorrection)) return false;
    drawCorrected(display, layer, region, correctionRecords(layer.colorCorrection), makeCanvas);
    return true;
  });
}

export const prepareCorrectionDisplay = createCorrectionDisplayPreparer(renderCorrectionLayers, correctionTilePixels);
