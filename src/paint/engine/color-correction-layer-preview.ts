import { correctionRecords } from './color-correction-stack-ops.js';
import { defaultAdvancedCorrection } from './color-correction-recipe.js';
import { renderCorrectionRecordPreview } from './color-correction-stack-render.js';
import { correctionMaskPreview } from './color-correction-mask-preview.js';
import type { LayerColorCorrection } from './color-correction-layer';
import type { CorrectionMask } from './color-correction-mask';
import type { CorrectionOpenOptions } from '../ui/color-correction-panel-types';

export function captureLayerCorrectionPreview<
  L extends { canvas: HTMLCanvasElement; colorCorrection?: LayerColorCorrection },
>(
  layer: L,
  options: CorrectionOpenOptions,
  makeCanvas: () => HTMLCanvasElement,
  assertCurrent: () => void,
  selectionMask?: () => CorrectionMask,
) {
  assertCurrent();
  const source = layer.canvas;
  const records = correctionRecords(layer.colorCorrection);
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
  const mask = selectionMask ? selectionMask() : current?.mask;
  const scale = Math.min(1, 512 / Math.max(source.width, source.height));
  const preview = makeCanvas();
  preview.width = Math.max(1, Math.round(source.width * scale));
  preview.height = Math.max(1, Math.round(source.height * scale));
  try {
    const ctx = preview.getContext('2d', { willReadFrequently: true });
    if (!ctx) throw new Error('Correction canvas unavailable.');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source, 0, 0, preview.width, preview.height);
    let pixels = ctx.getImageData(0, 0, preview.width, preview.height).data;
    const preceding = records.slice(0, index);
    if (preceding.some((record) => record.enabled))
      pixels = renderCorrectionRecordPreview(pixels, preview, source, preceding);
    const coverage = mask ? correctionMaskPreview(mask, source, preview) : undefined;
    assertCurrent();
    return {
      layer,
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
  } finally {
    preview.width = preview.height = 0;
  }
}
