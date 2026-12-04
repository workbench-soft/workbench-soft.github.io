import * as Y from 'yjs';
import { setDocumentV2Conditions, type DocumentV2Conditions } from './document-v2-context';
import { createDocumentV2FieldHistory, type DocumentV2Inverse } from './document-v2-field-history';
import { documentV2Roots, type DocumentV2Operation } from './document-v2-types';

type Step = { pixels: boolean; result: boolean; fields: DocumentV2Inverse[] };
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
  const first = (stack: Step[]) =>
    [...stack].reverse().find((step) => step.pixels || fields.applicable(step.fields).length);
  const conditions = (step: Step): DocumentV2Conditions | null => {
    const guards = fields.guards(step.fields);
    const strict = step.result || guards.some((guard) => guard.field === 'deleted');
    const revision = strict ? options.revision() : null;
    if (strict && revision === null) return null;
    return {
      epoch: options.epoch,
      ...(revision !== null ? { expectedRevision: revision } : {}),
      ...(guards.length ? { guards } : {}),
    };
  };
  const available = (stack: Step[]) => {
    if (disposed || generationChanged) return false;
    const step = first(stack);
    return !!step && conditions(step) !== null;
  };
  const move = (from: Step[], to: Step[], direction: 'undo' | 'redo') => {
    if (!available(from)) return false;
    while (from.length) {
      const step = from.pop()!;
      if (!step.pixels && !fields.applicable(step.fields).length) continue;
      const context = conditions(step);
      if (!context) {
        from.push(step);
        return false;
      }
      let reverse: DocumentV2Inverse[] = [],
        pixels = false;
      const apply = (transaction: Y.Transaction) => {
        setDocumentV2Conditions(transaction, context);
        reverse = fields.replay(step.fields);
      };
      if (step.pixels) {
        // Enter the UndoManager's own transaction while its undo/redo flags are
        // active, so lifecycle changes and pixels form exactly one outbox entry.
        const before = (transaction: Y.Transaction) => {
          doc.off('beforeTransaction', before);
          apply(transaction);
        };
        doc.on('beforeTransaction', before);
        try {
          pixels = raster[direction]() !== null;
        } finally {
          doc.off('beforeTransaction', before);
        }
      } else doc.transact(apply, replayOrigin);
      if (!reverse.length && !pixels) continue;
      to.push({ pixels, result: step.result, fields: reverse });
      return true;
    }
    return false;
  };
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
