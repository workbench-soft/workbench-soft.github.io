import { createLiquifyLayerTransaction } from './liquify-layer-transaction.js';
import { createLiquifyRasterSession } from './liquify-raster-session.js';
import { copyRasterSurface } from './raster-surface.js';

type Ports = {
  makeCanvas(): HTMLCanvasElement;
  assertCurrent(): void;
  commit(canvas: HTMLCanvasElement, assertCurrent: () => void): Promise<void>;
  onCommitted(canvas: HTMLCanvasElement): void;
};

export function createLiquifyPreviewSession(
  source: CanvasRenderingContext2D,
  mask: CanvasRenderingContext2D | undefined,
  ports: Ports,
) {
  const { canvas } = source;
  const { canvas: preview, context } = copyRasterSurface(ports.makeCanvas, canvas, canvas.width, canvas.height, true);
  let handedOff = false;
  try {
    const transaction = createLiquifyLayerTransaction(createLiquifyRasterSession(source, context, mask), {
      assertCurrent: ports.assertCurrent,
      async commit(guard) {
        // Publication can transfer ownership to history even when it throws.
        handedOff = true;
        await ports.commit(preview, guard);
      },
    });
    function releaseClosed() {
      if (transaction.phase === 'closed' && !handedOff) preview.width = preview.height = 0;
    }
    return {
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
          if (committed) ports.onCommitted(preview);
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
