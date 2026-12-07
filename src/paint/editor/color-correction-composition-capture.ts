import { captureSharedCorrection } from './shared-correction-capture.js';
import { makeCanvas } from './surfaces.js';
import { model } from './state-model.js';
import { input } from './state-input.js';
import { correctionUnavailable } from './color-correction-availability.js';
import { documentState } from './document-capture.js';
import { loadCorrectionRenderer, currentCorrectionRenderer } from './color-correction-renderer.js';
import type { CorrectionOpenOptions } from '../ui/color-correction-panel-types.js';

export async function captureCompositionTarget(options: CorrectionOpenOptions = {}) {
  const before = documentState();
  const sharedCorrection = captureSharedCorrection({ kind: 'composition' });
  const generation = model.documentRevisions.generation;
  const rasterVersion = input.smartImageVersion;
  function assertCurrent() {
    sharedCorrection?.assertCurrent();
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
  const target = await currentCorrectionRenderer().captureCompositionCorrectionTarget(
    before.layers,
    before,
    before.compositionCorrection,
    makeCanvas,
    assertCurrent,
    options,
  );
  return { ...target, before, sharedCorrection };
}
