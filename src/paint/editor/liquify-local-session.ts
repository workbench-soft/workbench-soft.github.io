import { loadLiquifyRuntime } from './liquify-runtime-loader.js';
import { copyRasterSurface } from '../engine/raster-surface.js';
import { correctionUnavailable } from './color-correction-availability.js';
import { captureLayerRevision } from './color-correction-capture.js';
import { commitLocalLayerPatch } from './color-correction-apply.js';
import { settleOpacity } from './document-raster.js';
import { activeLayer } from './document-state.js';
import { context2D } from './dom.js';
import { renderOverlay } from './selection-preview.js';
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
  const { createLiquifyRasterSession, createLiquifyLayerTransaction } = await loadLiquifyRuntime();
  assertCurrent();
  const { canvas: preview, context } = copyRasterSurface(
    makeCanvas,
    layer.canvas,
    layer.canvas.width,
    layer.canvas.height,
    true,
  );
  let handedOff = false;
  try {
    const raster = createLiquifyRasterSession(
      context2D(layer.canvas),
      context,
      input.selected ? surfaces.mc : undefined,
    );
    const transaction = createLiquifyLayerTransaction(raster, {
      assertCurrent,
      async commit(guard) {
        // After any publication attempt, do not clear a canvas that history may retain.
        handedOff = true;
        await commitLocalLayerPatch(layer, { canvas: preview }, guard);
      },
    });
    function releaseClosed() {
      if (transaction.phase === 'closed' && !handedOff) preview.width = preview.height = 0;
    }
    return {
      session: {
        preview,
        get phase() {
          return transaction.phase;
        },
        dab: transaction.dab,
        stroke: transaction.stroke,
        setBefore: transaction.setBefore,
        async apply() {
          try {
            const committed = await transaction.apply();
            if (committed) {
              if (input.tool === 'transform') input.transformBounds = surfaces.layerBounds.get(preview) ?? null;
              renderOverlay();
            }
            return committed;
          } finally {
            releaseClosed();
          }
        },
        cancel() {
          try {
            return transaction.cancel();
          } finally {
            releaseClosed();
          }
        },
      },
    };
  } catch (error) {
    preview.width = preview.height = 0;
    throw error;
  }
}

export type LocalLiquifySession = NonNullable<Awaited<ReturnType<typeof openLocalLiquify>>['session']>;
