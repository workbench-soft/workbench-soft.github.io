import { loadLiquifyRuntime } from './liquify-runtime-loader.js';
import { correctionUnavailable } from './color-correction-availability.js';
import { captureLayerRevision } from './color-correction-capture.js';
import { commitLocalLayerPatch } from './color-correction-apply.js';
import { settleOpacity } from './document-raster.js';
import { renderOverlay } from './selection-preview.js';
import { activeLayer } from './document-state.js';
import { context2D } from './dom.js';
import { input } from './state-input.js';
import { model } from './state-model.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { makeCanvas } from './surfaces.js';

// The consumer reads the detached preview without resizing or editing it.
// Once Apply succeeds, the document and its history own that canvas.
export async function openLocalLiquify() {
  if (shared.sharedEditor?.active) return { reason: 'sharedUnsupported' as const };
  const reason = correctionUnavailable();
  if (reason) return { reason };
  if (activeLayer().text) return { reason: 'lockedHidden' as const };
  settleOpacity();
  const { layer, assertCurrent: assertLayer } = captureLayerRevision();
  function assertCurrent() {
    if (shared.sharedEditor?.active || model.opacityTransaction.pending) throw new Error('Liquify target changed.');
    assertLayer();
    if (activeLayer().text) throw new Error('Liquify target changed.');
  }
  assertCurrent();
  const { createLiquifyPreviewSession } = await loadLiquifyRuntime();
  assertCurrent();
  return {
    session: createLiquifyPreviewSession(context2D(layer.canvas), input.selected ? surfaces.mc : undefined, {
      makeCanvas,
      assertCurrent,
      commit: (canvas, guard) => commitLocalLayerPatch(layer, { canvas }, guard),
      onCommitted(canvas) {
        if (input.tool === 'transform') input.transformBounds = surfaces.layerBounds.get(canvas) ?? null;
        renderOverlay();
      },
    }),
  };
}

export type LocalLiquifySession = NonNullable<Awaited<ReturnType<typeof openLocalLiquify>>['session']>;
