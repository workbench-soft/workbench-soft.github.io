import * as Y from 'yjs';
import { replayRasterPatches } from '../../../public/paint/modules/collaboration-raster.js';
import { createSharedHistory, type SharedHistory } from './shared-history';
import { copyPatch, validateOperation, type Operation, type RasterPatch } from './shared-raster-operation';
import { createSharedRasterRegionRenderer } from './shared-raster-region';
import { createSharedRasterRegionSubscription } from './shared-raster-regions';
export type { RasterPatch } from './shared-raster-operation';

// Yjs owns ordering and convergence. The renderer owns pixels; the UI owns neither.
export function createSharedRasterDocument(doc: Y.Doc, sharedHistory?: SharedHistory) {
  if (sharedHistory && sharedHistory.doc !== doc) throw new Error('Shared history belongs to a different document.');
  const operations = doc.getArray<Operation>('paint:raster:v1');
  const history = sharedHistory ?? createSharedHistory(doc);

  function append(layerId: string, patch: RasterPatch) {
    validateOperation({ layerId, patch });
    if (!patch.runs.length) return;
    history.transact(() => operations.push([{ layerId, patch: copyPatch(patch) }]));
  }

  function render(layerId: string, base: Uint8ClampedArray) {
    const patches: RasterPatch[] = [];
    for (const operation of operations.toArray()) {
      validateOperation(operation);
      if (operation.layerId === layerId) patches.push(operation.patch);
    }
    return replayRasterPatches(base, patches) as Uint8ClampedArray;
  }

  function subscribe(listener: () => void) {
    operations.observe(listener);
    return () => operations.unobserve(listener);
  }

  return {
    append,
    render,
    renderRegion: createSharedRasterRegionRenderer(operations),
    subscribeRegions: createSharedRasterRegionSubscription(operations),
    subscribe,
    undo: () => history.undo(),
    redo: () => history.redo(),
    canUndo: () => history.canUndo(),
    canRedo: () => history.canRedo(),
    destroy: () => {
      if (!sharedHistory) history.destroy();
    },
  };
}
