import { registerPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { correctionUnavailable } from './color-correction-availability.js';
import { captureLayerRevision } from './color-correction-capture.js';
import { commitLocalLayerPatch } from './color-correction-apply.js';
import { settleOpacity } from './document-raster.js';
import { activeLayer } from './document-state.js';
import { renderOverlay } from './selection-preview.js';
import { input } from './state-input.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';

function openTiltShift() {
  if (shared.sharedEditor?.active) return { reason: 'shared' as const };
  if (input.selected) return { reason: 'selection' as const };
  const reason = correctionUnavailable();
  if (reason) return { reason };
  if (activeLayer().text) return { reason: 'lockedHidden' as const };
  settleOpacity();
  const { layer, assertCurrent } = captureLayerRevision();
  const source = layer.canvas;
  return {
    session: {
      source,
      async apply(canvas: HTMLCanvasElement) {
        await commitLocalLayerPatch(layer, { canvas }, () => {
          if (shared.sharedEditor?.active) throw new Error('Correction target changed.');
          assertCurrent();
        });
        if (input.tool === 'transform') input.transformBounds = surfaces.layerBounds.get(canvas) ?? null;
        renderOverlay();
      },
    },
  };
}

export type TiltShiftPort = typeof openTiltShift;
export type TiltShiftSession = NonNullable<ReturnType<TiltShiftPort>['session']>;

export function initializeTiltShiftPort() {
  registerPaintPort(document, 'tilt-shift', openTiltShift);
}
