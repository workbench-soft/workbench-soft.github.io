import { context2D } from './dom.js';
import { makeCanvas } from './surfaces.js';
import { model } from './state-model.js';
import { input } from './state-input.js';
import { activeLayer } from './document-state.js';
import { correctionUnavailable } from './color-correction-availability.js';
import { captureSelectionCorrectionMask } from './color-correction-selection.js';
import { correctionMaskPreview } from '../engine/color-correction-mask-preview.js';
import { correctionRecords } from '../engine/color-correction-stack-ops.js';

export function captureCorrectionTarget() {
  const layer = activeLayer();
  const revision = model.documentRevisions.revision;
  const generation = model.documentRevisions.generation;
  const rasterVersion = input.smartImageVersion;
  const selectionVersion = input.selectionVersion;
  const selected = input.selected;
  const mask = selected ? captureSelectionCorrectionMask() : correctionRecords(layer.colorCorrection).at(-1)?.mask;
  const source = layer.canvas;
  const scale = Math.min(1, 512 / Math.max(source.width, source.height));
  const preview = makeCanvas();
  preview.width = Math.max(1, Math.round(source.width * scale));
  preview.height = Math.max(1, Math.round(source.height * scale));
  const ctx = context2D(preview, { willReadFrequently: true });
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, preview.width, preview.height);
  const pixels = ctx.getImageData(0, 0, preview.width, preview.height).data;
  const coverage = mask ? correctionMaskPreview(mask, source, preview) : undefined;
  function assertCurrent() {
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
  return {
    layer,
    mask,
    targetKind: mask ? ('selection' as const) : ('layer' as const),
    preview: { pixels, width: preview.width, height: preview.height, ...(coverage ? { mask: coverage } : {}) },
    assertCurrent,
  };
}
