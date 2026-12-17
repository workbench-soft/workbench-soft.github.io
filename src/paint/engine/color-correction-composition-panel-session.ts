import type { ColorCorrectionPanelSession } from '../ui/color-correction-panel-types.js';
import type { DocumentSnapshot } from '../editor/types.js';
import type { captureCompositionCorrectionTarget } from './color-correction-composition-preview.js';
import { canBakeCorrection } from './color-correction-bake.js';
import { prepareCompositionCorrection } from './color-correction-composition.js';
import { createCompositionCorrectionSession } from './color-correction-composition-session.js';
import { applyCompositionRecord } from './color-correction-composition-target.js';
import { attachCompositionFullScopeSession } from './color-correction-scope-sessions.js';
import { removeCorrectionRecord, reorderCorrectionRecord } from './color-correction-stack-ops.js';

type Target = Awaited<ReturnType<typeof captureCompositionCorrectionTarget>> & { before: DocumentSnapshot };

export function createLocalCompositionPanelSession(
  target: Target,
  locale: string,
  makeCanvas: () => HTMLCanvasElement,
  commit: (previous: DocumentSnapshot, next: DocumentSnapshot, prepared: HTMLCanvasElement) => void,
  bake: (guard: () => void) => Promise<void>,
) {
  const { before, index } = target;
  const session = createCompositionCorrectionSession(before, {
    assertCurrent: target.assertCurrent,
    prepare: (next, guard) =>
      prepareCompositionCorrection(next.layers, next, next.compositionCorrection, makeCanvas, guard),
    commit,
  });
  const correction = before.compositionCorrection;
  const panel: ColorCorrectionPanelSession = {
    target: '',
    targetKind: target.targetKind,
    index,
    count: target.count,
    mode: target.mode,
    forceDirty: target.forceDirty,
    preview: target.preview,
    initial: target.initial,
    enabled: target.enabled,
    locale,
    async apply(settings, enabled) {
      await session.apply(applyCompositionRecord(correction, before, index, settings, enabled));
    },
    async remove() {
      await session.apply(removeCorrectionRecord(correction, index));
    },
    async reorder(direction) {
      await session.apply(reorderCorrectionRecord(correction, index, direction));
    },
    ...(canBakeCorrection(before, 'composition') ? { bake: () => session.bake(bake) } : {}),
    cancel: session.cancel,
  };
  return attachCompositionFullScopeSession(panel, target, makeCanvas);
}
