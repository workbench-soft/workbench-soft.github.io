import { context2D } from './dom.js';
import { makeCanvas } from './surfaces.js';
import { model } from './state-model.js';
import { input } from './state-input.js';
import { correctionUnavailable } from './color-correction-availability.js';
import { documentState } from './document-capture.js';
import { defaultAdvancedCorrection } from '../engine/color-correction-recipe.js';
import { loadCorrectionRenderer, currentCorrectionRenderer } from './color-correction-renderer.js';
import type { CorrectionOpenOptions } from '../ui/color-correction-panel-types.js';
import type { CorrectionStack } from '../engine/color-correction-stack.js';

export async function captureCompositionTarget(options: CorrectionOpenOptions = {}) {
  const before = documentState();
  const generation = model.documentRevisions.generation;
  const rasterVersion = input.smartImageVersion;
  function assertCurrent() {
    if (
      correctionUnavailable('composition') ||
      model.documentRevisions.generation !== generation ||
      model.documentRevisions.revision !== before.revision ||
      model.activeId !== before.activeId ||
      input.smartImageVersion !== rasterVersion
    )
      throw new Error('Correction target changed.');
  }
  await loadCorrectionRenderer();
  assertCurrent();
  const records = before.compositionCorrection?.records ?? [];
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
  const preceding = records.slice(0, index);
  const prefix: CorrectionStack | undefined = preceding.length ? { version: 3, records: preceding } : undefined;
  const source = await currentCorrectionRenderer().prepareCompositionCorrection(
    before.layers,
    before,
    prefix,
    makeCanvas,
    assertCurrent,
  );
  assertCurrent();
  const scale = Math.min(1, 512 / Math.max(source.width, source.height));
  const preview = makeCanvas();
  preview.width = Math.max(1, Math.round(source.width * scale));
  preview.height = Math.max(1, Math.round(source.height * scale));
  const ctx = context2D(preview, { willReadFrequently: true });
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, preview.width, preview.height);
  const pixels = ctx.getImageData(0, 0, preview.width, preview.height).data;
  assertCurrent();
  return {
    before,
    index,
    count: records.length,
    mode,
    forceDirty: mode === 'duplicate',
    initial: current?.recipe ?? defaultAdvancedCorrection(),
    enabled: current?.enabled ?? true,
    targetKind: 'composition' as const,
    preview: { pixels, width: preview.width, height: preview.height },
    assertCurrent,
  };
}
