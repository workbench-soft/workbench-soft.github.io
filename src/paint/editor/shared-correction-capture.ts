import { shared } from './state-shared.js';
import type { CorrectionTarget } from '../collaboration/document-v3-read';
import type { LayerColorCorrection } from '../engine/color-correction-layer';

export function captureSharedCorrection(target: CorrectionTarget) {
  if (!shared.sharedEditor?.active) return undefined;
  const commands = shared.sharedEditor.commands?.correction;
  const captured = commands?.capture();
  if (!commands || !captured) throw new Error('Shared correction editing is unavailable.');
  function assertCurrent() {
    const current = commands!.capture();
    if (
      shared.sharedEditor.commands?.correction !== commands ||
      !current ||
      current.epoch !== captured!.epoch ||
      current.revision !== captured!.revision
    )
      throw new Error('Shared correction target changed.');
  }
  return {
    assertCurrent,
    async apply(correction: LayerColorCorrection | undefined) {
      assertCurrent();
      await commands.edit({ ...captured, target, correction: correction ?? null });
    },
  };
}
