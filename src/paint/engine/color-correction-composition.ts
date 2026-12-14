import { paddedRegion, photoMargin } from './color-correction-photo-region.js';
import { createCorrectionDisplayPreparer } from './color-correction-display-prep.js';
import { correctionRegion, correctionTilePixels, renderCorrectionLayers } from './color-correction-layer-render.js';
import { renderCorrectionRecordTile } from './color-correction-stack-render.js';
import { validateCompositionStack } from './color-correction-composition-stack.js';
import type { CorrectionRecord, CorrectionStack } from './color-correction-stack.js';
import type { DirtyRegion } from './dirty-region.js';

type Layer = Parameters<typeof renderCorrectionLayers>[2][number];
type Size = { width: number; height: number };

function checkedSize(size: Size): Size {
  const { width, height } = size;
  if (
    !Number.isSafeInteger(width) ||
    !Number.isSafeInteger(height) ||
    width < 1 ||
    height < 1 ||
    width > 8192 ||
    height > 8192 ||
    width * height > 8_000_000
  )
    throw new RangeError('Invalid composition correction dimensions.');
  return { width, height };
}

function drawTile(
  display: CanvasRenderingContext2D,
  size: Size,
  layers: readonly Layer[],
  makeCanvas: () => HTMLCanvasElement,
  region: DirtyRegion,
  records: readonly CorrectionRecord[],
) {
  const pad = photoMargin(records);
  const area = paddedRegion(region, size, pad);
  let ctx = display;
  if (pad) {
    const scratch = makeCanvas();
    scratch.width = area.w;
    scratch.height = area.h;
    ctx = scratch.getContext('2d')!;
    ctx.translate(-area.x, -area.y);
  }
  renderCorrectionLayers(ctx, size, layers, makeCanvas, area);
  if (!records.length) return;
  const tile = ctx.getImageData(pad ? 0 : area.x, pad ? 0 : area.y, area.w, area.h);
  tile.data.set(renderCorrectionRecordTile(tile.data, records, area));
  if (pad) display.putImageData(tile, area.x, area.y, region.x - area.x, region.y - area.y, region.w, region.h);
  else display.putImageData(tile, area.x, area.y);
}

// Live redraw always starts from the original layers, never the adjusted display.
export function renderCompositionCorrection(
  display: CanvasRenderingContext2D,
  size: Size,
  layers: readonly Layer[],
  makeCanvas: () => HTMLCanvasElement,
  correction: CorrectionStack,
  dirty: DirtyRegion | null = null,
) {
  const dimensions = checkedSize(size);
  const enabled = correction.records.filter((record) => record.enabled);
  if (!enabled.length) return renderCorrectionLayers(display, dimensions, layers, makeCanvas, dirty);
  const region = correctionRegion(dimensions, dirty);
  if (!region.w || !region.h) return;
  const rows = Math.max(1, Math.floor(correctionTilePixels / region.w));
  for (let y = region.y; y < region.y + region.h; y += rows) {
    const tile = { x: region.x, y, w: region.w, h: Math.min(rows, region.y + region.h - y) };
    drawTile(display, dimensions, layers, makeCanvas, tile, enabled);
  }
}

// Stage a complete result before publishing a changed adjustment stack.
export async function prepareCompositionCorrection(
  layers: readonly Layer[],
  size: Size,
  correction: CorrectionStack | undefined,
  makeCanvas: () => HTMLCanvasElement,
  assertCurrent: () => void,
) {
  const dimensions = checkedSize(size);
  const records = correction === undefined ? [] : validateCompositionStack(correction, dimensions).records;
  const enabled = records.filter((record) => record.enabled);
  const prepare = createCorrectionDisplayPreparer<Layer>((display, image, captured, factory, region) => {
    drawTile(display, image, captured, factory, region, enabled);
  }, correctionTilePixels);
  assertCurrent();
  return prepare(layers.slice(), dimensions, makeCanvas, assertCurrent);
}
