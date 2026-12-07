import type { ColorCorrectionEditorPort } from '../ui/color-correction-panel-types';
import { registerPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { correctionUnavailable } from './color-correction-availability.js';
import { openCompositionSession } from './color-correction-composition-port.js';
import { currentCorrectionRenderer } from './color-correction-renderer.js';
import { captureCorrectionTarget } from './color-correction-capture.js';
import {
  applyLayerColorCorrection,
  removeLayerColorCorrection,
  reorderLayerColorCorrection,
} from './color-correction-apply.js';
import { bakeCorrection } from './color-correction-bake.js';
import { documentState } from './document-capture.js';
import { settleOpacity } from './document-raster.js';

const port: ColorCorrectionEditorPort = {
  async open(locale, options) {
    const reason = correctionUnavailable(options?.target);
    if (reason) return { ok: false, reason };
    try {
      settleOpacity();
      if (options?.target === 'composition')
        return { ok: true, session: await openCompositionSession(locale, options) };
      const target = await captureCorrectionTarget(options);
      return {
        ok: true,
        session: currentCorrectionRenderer().createLayerCorrectionPanelSession(target, locale, {
          apply: applyLayerColorCorrection,
          remove: removeLayerColorCorrection,
          reorder: reorderLayerColorCorrection,
          bake: (current) => bakeCorrection(documentState(), 'layer', current.assertCurrent),
        }),
      };
    } catch {
      return { ok: false, reason: 'previewError' };
    }
  },
};

export function initializeColorCorrectionPort() {
  registerPaintPort(document, 'color-correction', port);
}
