import type { ColorCorrectionPanelSession } from '../ui/color-correction-panel-types';
import type { captureCompositionTarget } from './color-correction-composition-capture';
import { currentCorrectionRenderer } from './color-correction-renderer.js';
import type { CorrectionStack } from '../engine/color-correction-stack';

type Target = Awaited<ReturnType<typeof captureCompositionTarget>>;

export function createSharedCompositionSession(target: Target, locale: string): ColorCorrectionPanelSession {
  const shared = target.sharedCorrection;
  if (!shared) throw new Error('Shared correction editing is unavailable.');
  const renderer = currentCorrectionRenderer();
  const before = target.before;
  let closed = false,
    busy = false;
  async function apply(build: () => CorrectionStack | undefined) {
    if (closed || busy) throw new Error('Correction session closed.');
    target.assertCurrent();
    busy = true;
    try {
      await shared!.apply(build());
      closed = true;
    } finally {
      busy = false;
    }
  }
  return {
    target: '',
    targetKind: target.targetKind,
    index: target.index,
    count: target.count,
    mode: target.mode,
    forceDirty: target.forceDirty,
    preview: target.preview,
    initial: target.initial,
    enabled: target.enabled,
    locale,
    apply: (settings, enabled) =>
      apply(() =>
        renderer.applyCompositionRecord(before.compositionCorrection, before, target.index, settings, enabled),
      ),
    remove: () => apply(() => renderer.removeCorrectionRecord(before.compositionCorrection, target.index)),
    reorder: (direction) =>
      apply(() => renderer.reorderCorrectionRecord(before.compositionCorrection, target.index, direction)),
    cancel() {
      closed = true;
    },
  };
}
