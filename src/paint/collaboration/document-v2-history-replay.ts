import type * as Y from 'yjs';
import { setDocumentV2Conditions, type DocumentV2Conditions } from './document-v2-context';
import type { createDocumentV2FieldHistory, DocumentV2Inverse } from './document-v2-field-history';

export type Step = { pixels: boolean; result: boolean; fields: DocumentV2Inverse[] };

export function createDocumentV2HistoryReplay(options: {
  doc: Y.Doc;
  raster: Y.UndoManager;
  fields: ReturnType<typeof createDocumentV2FieldHistory>;
  replayOrigin: symbol;
  epoch: number;
  revision: () => number | null;
  active: () => boolean;
}) {
  const { doc, raster, fields, replayOrigin } = options;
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
    if (!options.active()) return false;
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
  return { available, move };
}
