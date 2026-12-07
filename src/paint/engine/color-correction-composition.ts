import { createCorrectionDisplayPreparer } from './color-correction-display-prep.js';
import { correctionTilePixels, renderCorrectionLayers } from './color-correction-layer-render.js';
import { renderCorrectionRecordTile } from './color-correction-stack-render.js';
import { validateCompositionStack } from './color-correction-composition-stack.js';
import type { CorrectionStack } from './color-correction-stack.js';

type Layer = Parameters<typeof renderCorrectionLayers>[2][number];
type Size = { width: number; height: number };

function checkedSize(size: Size): Size {
  const { width, height } = size;
  if (
    !Number.isSafeInteger(width) ||
    !Number.isSafeInteger(height) ||
    width < 1 ||
    height < 1 ||
    width > correctionTilePixels ||
    width * height > 8_000_000
  )
    throw new RangeError('Invalid composition correction dimensions.');
  return { width, height };
}

// Render the visible layer stack first (including its masks, opacity,
// blend modes and individual corrections). Only then adjust the blended
// pixels. The caller publishes the completed surface after its revision
// guard succeeds; no source layer or existing display is changed.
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
  const snapshot = layers.slice();
  const prepare = createCorrectionDisplayPreparer<Layer>((display, image, captured, factory, region) => {
    renderCorrectionLayers(display, image, captured, factory, region);
    if (!enabled.length) return;
    const tile = display.getImageData(region.x, region.y, region.w, region.h);
    const corrected = renderCorrectionRecordTile(tile.data, enabled, region);
    tile.data.set(corrected);
    display.putImageData(tile, region.x, region.y);
  }, correctionTilePixels);
  assertCurrent();
  return prepare(snapshot, dimensions, makeCanvas, assertCurrent);
}
