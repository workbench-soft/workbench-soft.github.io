import type { ColorCorrectionEditorPort } from '../ui/color-correction-panel-types';
import { registerPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { correctionUnavailable } from './color-correction-availability.js';
import { openCompositionSession } from './color-correction-composition-port.js';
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
      let closed = false;
      let applying = false;
      const assertOpen = () => {
        if (closed) throw new Error('Correction session closed.');
        target.assertCurrent();
      };
      async function commit(action: (current: Awaited<ReturnType<typeof captureCorrectionTarget>>) => Promise<void>) {
        if (closed || applying) throw new Error('Correction session closed.');
        applying = true;
        try {
          await action({ ...target, assertCurrent: assertOpen });
          closed = true;
        } finally {
          applying = false;
        }
      }
      return {
        ok: true,
        session: {
          target: target.layer.name,
          targetKind: target.targetKind,
          index: target.index,
          count: target.count,
          mode: target.mode,
          forceDirty: target.forceDirty,
          preview: target.preview,
          initial: target.initial,
          enabled: target.enabled,
          locale,
          apply: (settings, enabled) => commit((current) => applyLayerColorCorrection(current, settings, enabled)),
          remove: () => commit(removeLayerColorCorrection),
          reorder: (direction) => commit((current) => reorderLayerColorCorrection(current, direction)),
          ...(target.count && !target.sharedCorrection
            ? { bake: () => commit((current) => bakeCorrection(documentState(), 'layer', current.assertCurrent)) }
            : {}),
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
