import * as Y from 'yjs';
import { replayRasterPatches, validateRasterPatch } from '../../../public/paint/modules/collaboration-raster.js';

export type RasterPatch = { pixelCount: number; runs: { start: number; rgba: Uint8Array }[] };
type Operation = { layerId: string; patch: RasterPatch };

const maxPixels = 8_000_000;

function validateOperation(operation: Operation) {
  if (!operation || typeof operation.layerId !== 'string' || !operation.layerId || operation.layerId.length > 128)
    throw new TypeError('Invalid shared layer ID.');
  const patch = operation.patch;
  if (!patch || patch.pixelCount > maxPixels) throw new RangeError('Invalid shared raster size.');
  validateRasterPatch(patch, patch.pixelCount);
}

function copyPatch(patch: RasterPatch): RasterPatch {
  return {
    pixelCount: patch.pixelCount,
    runs: patch.runs.map(({ start, rgba }) => ({ start, rgba: new Uint8Array(rgba) })),
  };
}

// Yjs owns ordering and convergence. The renderer owns pixels; the UI owns neither.
export function createSharedRasterDocument(doc: Y.Doc) {
  const operations = doc.getArray<Operation>('paint:raster:v1');
  const origin = Symbol('local-raster-edit');
  const history = new Y.UndoManager(operations, { trackedOrigins: new Set([origin]), captureTimeout: 0 });

  function append(layerId: string, patch: RasterPatch) {
    validateOperation({ layerId, patch });
    if (!patch.runs.length) return;
    doc.transact(() => operations.push([{ layerId, patch: copyPatch(patch) }]), origin);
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
    subscribe,
    undo: () => history.undo(),
    redo: () => history.redo(),
    canUndo: () => history.canUndo(),
    canRedo: () => history.canRedo(),
    destroy: () => history.destroy(),
  };
}
