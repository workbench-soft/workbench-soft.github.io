import type { RasterPatch } from './collaboration-raster.js';
import { createLiquifyPreviewSession } from './liquify-preview-session.js';
import { createLiquifyPatchCollector } from './liquify-shared-patch.js';

type Ports = {
  makeCanvas(): HTMLCanvasElement;
  assertCurrent(): void;
  maxBytes: number;
  commit(patch: RasterPatch, assertCurrent: () => void): Promise<void>;
};

export function createSharedLiquifyPreviewSession(
  source: CanvasRenderingContext2D,
  mask: CanvasRenderingContext2D | undefined,
  ports: Ports,
) {
  const { width, height } = source.canvas;
  const collector = createLiquifyPatchCollector(width, height, ports.maxBytes);
  let prepared: RasterPatch | undefined;
  return createLiquifyPreviewSession(source, mask, {
    makeCanvas: ports.makeCanvas,
    assertCurrent: ports.assertCurrent,
    shared: {
      collect: collector.add,
      commit(guard) {
        prepared ??= collector.finish();
        return ports.commit(prepared, guard);
      },
      clear() {
        prepared = undefined;
        collector.clear();
      },
    },
  });
}
