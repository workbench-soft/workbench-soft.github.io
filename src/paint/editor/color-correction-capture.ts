import { captureSharedCorrection } from './shared-correction-capture.js';
import { context2D } from './dom.js';
import { makeCanvas } from './surfaces.js';
import { model } from './state-model.js';
import { input } from './state-input.js';
import { activeLayer } from './document-state.js';
import { correctionUnavailable } from './color-correction-availability.js';
import { surfaces } from './state-surfaces.js';
import { defaultAdvancedCorrection } from '../engine/color-correction-recipe.js';
import { loadCorrectionRenderer, currentCorrectionRenderer } from './color-correction-renderer.js';
import type { CorrectionOpenOptions } from '../ui/color-correction-panel-types.js';

export async function captureCorrectionTarget(options: CorrectionOpenOptions = {}) {
  const layer = activeLayer();
  const sharedCorrection = captureSharedCorrection({ kind: 'layer', layerId: layer.layerKey });
  const revision = model.documentRevisions.revision;
  const generation = model.documentRevisions.generation;
  const rasterVersion = input.smartImageVersion;
  const selectionVersion = input.selectionVersion;
  const selected = input.selected;
  const source = layer.canvas;
  function assertCurrent() {
    sharedCorrection?.assertCurrent();
    if (
      correctionUnavailable() ||
      model.documentRevisions.generation !== generation ||
      model.documentRevisions.revision !== revision ||
      input.smartImageVersion !== rasterVersion ||
      input.selectionVersion !== selectionVersion ||
      input.selected !== selected ||
      model.activeId !== layer.id ||
      activeLayer().layerKey !== layer.layerKey ||
      activeLayer().canvas !== source
    )
      throw new Error('Correction target changed.');
  }
  if (layer.colorCorrection) {
    await loadCorrectionRenderer();
    assertCurrent();
  }
  const records = layer.colorCorrection ? currentCorrectionRenderer().correctionRecords(layer.colorCorrection) : [];
  const mode = options.mode ?? 'edit';
  const index = mode === 'edit' ? (options.index ?? Math.max(0, records.length - 1)) : records.length;
  const originalIndex = options.index ?? records.length - 1;
  if (
    !Number.isSafeInteger(index) ||
    index < 0 ||
    index > records.length ||
    (mode === 'edit' && index === records.length && records.length > 0) ||
    (mode === 'duplicate' &&
      (!Number.isSafeInteger(originalIndex) || originalIndex < 0 || originalIndex >= records.length))
  )
    throw new RangeError('Unknown correction record.');
  const current = mode === 'duplicate' ? records[originalIndex] : records[index];
  let mask = current?.mask;
  const scale = Math.min(1, 512 / Math.max(source.width, source.height));
  const preview = makeCanvas();
  preview.width = Math.max(1, Math.round(source.width * scale));
  preview.height = Math.max(1, Math.round(source.height * scale));
  const ctx = context2D(preview, { willReadFrequently: true });
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, preview.width, preview.height);
  let pixels = ctx.getImageData(0, 0, preview.width, preview.height).data;
  if (selected) {
    await loadCorrectionRenderer();
    assertCurrent();
    const bounds = input.selectionBounds;
    if (!bounds) throw new Error('Correction selection disappeared.');
    mask = currentCorrectionRenderer().captureCorrectionSelectionAlpha(surfaces.mc, bounds, surfaces.mask);
  }
  const preceding = records.slice(0, index);
  const earlierEnabled = preceding.some((record) => record.enabled);
  if (mask || earlierEnabled) {
    await loadCorrectionRenderer();
    assertCurrent();
  }
  if (earlierEnabled)
    pixels = currentCorrectionRenderer().renderCorrectionRecordPreview(pixels, preview, source, preceding);
  const coverage = mask ? currentCorrectionRenderer().correctionMaskPreview(mask, source, preview) : undefined;
  assertCurrent();
  return {
    layer,
    sharedCorrection,
    mask,
    index,
    count: records.length,
    mode,
    forceDirty: mode === 'duplicate',
    initial: current?.recipe ?? defaultAdvancedCorrection(),
    enabled: current?.enabled ?? true,
    targetKind: mask ? ('selection' as const) : ('layer' as const),
    preview: { pixels, width: preview.width, height: preview.height, ...(coverage ? { mask: coverage } : {}) },
    assertCurrent,
  };
}
