import { currentCorrectionRenderer } from './color-correction-renderer.js';
import { makeCanvas } from './surfaces.js';
import { restore } from './document-restore.js';
import { remember } from './document-reset.js';
import type { DocumentSnapshot } from './types.js';
import type { CorrectionTarget } from '../ui/color-correction-panel-types.js';

export async function bakeCorrection(before: DocumentSnapshot, target: CorrectionTarget, assertCurrent: () => void) {
  const { next, display } = await currentCorrectionRenderer().prepareCorrectionBake(
    before,
    target,
    makeCanvas,
    assertCurrent,
  );
  assertCurrent();
  try {
    restore(next, display);
    if (!next.layers.some((layer) => layer.canvas === display)) display.width = display.height = 0;
  } catch (error) {
    restore(before);
    throw error;
  }
  remember(before);
}
