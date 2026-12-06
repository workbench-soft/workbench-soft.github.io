import * as Y from 'yjs';
import { createSharedLayerHistory, type LayerInverse } from './shared-layer-history';

// A connection uses one chronological history for both pixels and layer fields.
// Only its unique origin is tracked; remote updates and bootstrap are excluded.
// Yjs manages raster insertion/deletion. Required metadata fields use guarded
// inverse edits: conflicting Y.Map undo can delete a field without restoring it.
export function createSharedHistory(doc: Y.Doc, includeLayers = false) {
  const origin = Symbol('local-shared-edit');
  const operations = doc.getArray('paint:raster:v1');
  const raster = new Y.UndoManager(operations, { trackedOrigins: new Set([origin]), captureTimeout: 0 });
  const layers = includeLayers ? createSharedLayerHistory(doc, origin, Symbol('local-shared-history')) : undefined;
  type Step = { raster: boolean; layers: LayerInverse[] };
  const undo: Step[] = [];
  const redo: Step[] = [];
  let disposed = false;
  const capture = (transaction: Y.Transaction) => {
    const fields = layers?.capture(transaction) ?? [];
    if (transaction.origin !== origin) return;
    const pixels = transaction.changedParentTypes.has(operations);
    if (!pixels && !fields.length) return;
    undo.push({ raster: pixels, layers: fields });
    redo.length = 0;
    if (!pixels) raster.clear(false, true);
  };
  doc.on('afterTransaction', capture);
  const move = (from: Step[], to: Step[], direction: 'undo' | 'redo') => {
    if (disposed) return false;
    while (from.length) {
      const step = from.pop()!;
      const fields = layers?.replay(step.layers) ?? [];
      const pixels = step.raster && raster[direction]() !== null;
      if (!fields.length && !pixels) continue;
      to.push({ raster: pixels, layers: fields });
      return true;
    }
    return false;
  };
  return {
    doc,
    origin,
    transact: (change: () => void) => doc.transact(change, origin),
    undo: () => move(undo, redo, 'undo'),
    redo: () => move(redo, undo, 'redo'),
    canUndo: () => !disposed && undo.length > 0,
    canRedo: () => !disposed && redo.length > 0,
    destroy() {
      if (disposed) return;
      disposed = true;
      doc.off('afterTransaction', capture);
      raster.destroy();
      undo.length = redo.length = 0;
    },
  };
}

export type SharedHistory = ReturnType<typeof createSharedHistory>;
