import * as Y from 'yjs';
import { setDocumentV2Conditions, type DocumentV2Conditions } from './document-v2-context';
import { createDocumentV2FieldHistory } from './document-v2-field-history';
import { documentV2Roots, type DocumentV2Operation } from './document-v2-types';

import { createDocumentV2HistoryReplay, type Step } from './document-v2-history-replay';
export function createDocumentV2History(doc: Y.Doc, options: { epoch: number; revision: () => number | null }) {
  const origin = Symbol('local-v2-command'),
    replayOrigin = Symbol('local-v2-inverse');
  const operations = doc.getArray<DocumentV2Operation>(documentV2Roots.raster);
  const raster = new Y.UndoManager(operations, { trackedOrigins: new Set([origin]), captureTimeout: 0 });
  const fields = createDocumentV2FieldHistory(doc, origin, (value) => value === replayOrigin || value === raster);
  const undo: Step[] = [],
    redo: Step[] = [];
  let disposed = false,
    generationChanged = false;
  const capture = (transaction: Y.Transaction) => {
    if (generationChanged) return;
    if (doc.getMap(documentV2Roots.metadata).get('epoch') !== options.epoch) {
      generationChanged = true;
      undo.length = redo.length = 0;
      raster.clear();
      return;
    }
    const inverse = fields.capture(transaction);
    if (transaction.origin !== origin) return;
    const events = transaction.changedParentTypes.get(operations) ?? [];
    const pixels = events.length > 0;
    const result = events.some(
      (event) =>
        event instanceof Y.YArrayEvent &&
        event.changes.delta.some(
          (change) =>
            Array.isArray(change.insert) &&
            change.insert.some((operation: DocumentV2Operation) => operation.kind === 'result'),
        ),
    );
    if (!pixels && !inverse.length) return;
    undo.push({ pixels, result, fields: inverse });
    redo.length = 0;
    if (!pixels) raster.clear(false, true);
  };
  doc.on('afterTransaction', capture);
  const { available, move } = createDocumentV2HistoryReplay({
    doc,
    raster,
    fields,
    replayOrigin,
    ...options,
    active: () => !disposed && !generationChanged,
  });
  return {
    origin,
    transact(change: () => void, conditions: Omit<DocumentV2Conditions, 'epoch'> = {}) {
      if (disposed || generationChanged) throw new Error('Shared history belongs to an expired generation.');
      doc.transact((transaction) => {
        setDocumentV2Conditions(transaction, { ...conditions, epoch: options.epoch });
        change();
      }, origin);
    },
    canUndo: () => available(undo),
    canRedo: () => available(redo),
    undo: () => move(undo, redo, 'undo'),
    redo: () => move(redo, undo, 'redo'),
    destroy() {
      if (disposed) return;
      disposed = true;
      doc.off('afterTransaction', capture);
      raster.destroy();
      undo.length = redo.length = 0;
    },
  };
}
export type DocumentV2History = ReturnType<typeof createDocumentV2History>;
