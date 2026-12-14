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
  return renderer.createLocalCompositionPanelSession(
    target,
    locale,
    makeCanvas,
    (previous, next, prepared) => {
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
    (guard) => bakeCorrection(target.before, 'composition', guard),
  );
}
