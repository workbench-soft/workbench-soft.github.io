import { currentV3Editor } from './shared-v3-editor-loader.js';
import { bakeCorrection } from './color-correction-bake.js';
import { captureCompositionTarget } from './color-correction-composition-capture.js';
import { currentCorrectionRenderer } from './color-correction-renderer.js';
import { model } from './state-model.js';
import { makeCanvas } from './surfaces.js';
import { publishCorrectionDisplay, renderDocument } from './document-raster.js';
import { remember } from './document-reset.js';
import type { ColorCorrectionPanelSession, CorrectionOpenOptions } from '../ui/color-correction-panel-types.js';

export async function openCompositionSession(
  locale: string,
  options?: CorrectionOpenOptions,
): Promise<ColorCorrectionPanelSession> {
  const target = await captureCompositionTarget(options);
  const renderer = currentCorrectionRenderer();
  if (target.sharedCorrection)
    return renderer.attachCompositionFullScopeSession(
      currentV3Editor().createSharedCompositionSession(target, locale, renderer),
      target,
      makeCanvas,
    );
  const before = target.before;
  const session = renderer.createCompositionCorrectionSession(before, {
    assertCurrent: target.assertCurrent,
    prepare: (next, guard) =>
      renderer.prepareCompositionCorrection(next.layers, next, next.compositionCorrection, makeCanvas, guard),
    commit(previous, next, prepared) {
      model.compositionCorrection = next.compositionCorrection;
      try {
        publishCorrectionDisplay(prepared);
      } catch (error) {
        model.compositionCorrection = previous.compositionCorrection;
        renderDocument();
        throw error;
      }
      remember(previous);
    },
  });
  const panel: ColorCorrectionPanelSession = {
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
    async apply(settings, enabled) {
      await session.apply(
        renderer.applyCompositionRecord(before.compositionCorrection, before, target.index, settings, enabled),
      );
    },
    async remove() {
      await session.apply(renderer.removeCorrectionRecord(before.compositionCorrection, target.index));
    },
    async reorder(direction) {
      await session.apply(renderer.reorderCorrectionRecord(before.compositionCorrection, target.index, direction));
    },
    ...(renderer.canBakeCorrection(before, 'composition')
      ? { bake: () => session.bake((guard) => bakeCorrection(before, 'composition', guard)) }
      : {}),
    cancel: session.cancel,
  };
  return renderer.attachCompositionFullScopeSession(panel, target, makeCanvas);
}
