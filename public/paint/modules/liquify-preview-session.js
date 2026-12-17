// Generated from src/paint/engine/liquify-preview-session.ts. Do not edit directly.
import { createLiquifyLayerTransaction } from './liquify-layer-transaction.js';
import { createLiquifyRasterSession } from './liquify-raster-session.js';
import { copyRasterSurface } from './raster-surface.js';
export function createLiquifyPreviewSession(source, mask, ports) {
  const { canvas } = source;
  const { canvas: preview, context } = copyRasterSurface(ports.makeCanvas, canvas, canvas.width, canvas.height, true);
  let handedOff = false;
  try {
    const transaction = createLiquifyLayerTransaction(createLiquifyRasterSession(source, context, mask), {
      assertCurrent: ports.assertCurrent,
      collect: ports.shared?.collect,
      async commit(guard) {
        if (ports.shared) return ports.shared.commit(guard);
        handedOff = true;
        await ports.commit(preview, guard);
      },
    });
    function releaseClosed() {
      if (transaction.phase !== 'closed') return;
      ports.shared?.clear();
      if (!handedOff) preview.width = preview.height = 0;
    }
    return {
      preview,
      shared: Boolean(ports.shared),
      get phase() {
        return transaction.phase;
      },
      dab: transaction.dab,
      stroke: transaction.stroke,
      setBefore: transaction.setBefore,
      async apply() {
        try {
          const committed = await transaction.apply();
          if (committed && !ports.shared) ports.onCommitted(preview);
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
    };
  } catch (error) {
    preview.width = preview.height = 0;
    throw error;
  }
}
