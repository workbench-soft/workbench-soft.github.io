// Generated from src/paint/engine/liquify-shared-preview.ts. Do not edit directly.
import { createLiquifyPreviewSession } from './liquify-preview-session.js';
import { createLiquifyPatchCollector } from './liquify-shared-patch.js';
export function createSharedLiquifyPreviewSession(source, mask, ports) {
  const { width, height } = source.canvas;
  const collector = createLiquifyPatchCollector(width, height, ports.maxBytes);
  let prepared;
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
