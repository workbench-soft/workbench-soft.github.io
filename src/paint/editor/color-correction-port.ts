import type { ColorCorrectionEditorPort } from '../ui/color-correction-panel-types';
import { defaultAdvancedCorrection } from '../engine/color-correction-recipe.js';
import { correctionRecords } from '../engine/color-correction-stack-ops.js';
import { registerPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { correctionUnavailable } from './color-correction-availability.js';
import { captureCorrectionTarget } from './color-correction-capture.js';
import { applyLayerColorCorrection } from './color-correction-apply.js';
import { settleOpacity } from './document-raster.js';

const port: ColorCorrectionEditorPort = {
  open(locale) {
    const reason = correctionUnavailable();
    if (reason) return { ok: false, reason };
    try {
      settleOpacity();
      const target = captureCorrectionTarget();
      const current = correctionRecords(target.layer.colorCorrection).at(-1);
      let closed = false;
      let applying = false;
      return {
        ok: true,
        session: {
          target: target.layer.name,
          targetKind: target.targetKind,
          preview: target.preview,
          initial: current?.recipe ?? defaultAdvancedCorrection(),
          enabled: current?.enabled ?? true,
          locale,
          async apply(settings, enabled) {
            if (closed || applying) throw new Error('Correction session closed.');
            applying = true;
            try {
              await applyLayerColorCorrection(
                {
                  ...target,
                  assertCurrent() {
                    if (closed) throw new Error('Correction session closed.');
                    target.assertCurrent();
                  },
                },
                settings,
                enabled,
              );
              closed = true;
            } finally {
              applying = false;
            }
          },
          cancel() {
            closed = true;
          },
        },
      };
    } catch {
      return { ok: false, reason: 'previewError' };
    }
  },
};

export function initializeColorCorrectionPort() {
  registerPaintPort(document, 'color-correction', port);
}
