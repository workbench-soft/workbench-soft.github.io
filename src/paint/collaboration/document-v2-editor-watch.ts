import type * as Y from 'yjs';
import { readDocumentV2, type DocumentV2Snapshot } from './document-v2-read';
import { validateDocumentV2Transition } from './document-v2-transition';
import type { SharedEditorConnectionOptions } from './editor-connection-types';
import type { SharedEditorPort } from './editor-port';
import type { DocumentV2History } from './document-v2-history';
import type { createSharedEditorPresentation } from './editor-connection-presentation';
import type { DocumentV2BindingLifecycle } from './document-v2-editor-lifecycle';

export function watchDocumentV2Editor(
  options: SharedEditorConnectionOptions,
  initial: DocumentV2Snapshot,
  port: SharedEditorPort,
  history: DocumentV2History,
  presentation: ReturnType<typeof createSharedEditorPresentation>,
  lifecycle: DocumentV2BindingLifecycle,
) {
  const { state, freeze, refresh } = lifecycle;
  let snapshot = initial;
  const observe = (transaction: Y.Transaction) => {
    if (state.blocked || state.closing) return;
    try {
      const next = readDocumentV2(options.doc);
      validateDocumentV2Transition(snapshot, next);
      const structure =
        JSON.stringify(snapshot.layers.map(({ id, deleted }) => [id, deleted])) !==
        JSON.stringify(next.layers.map(({ id, deleted }) => [id, deleted]));
      const results =
        snapshot.operations
          .filter((op) => op.kind === 'result')
          .map((op) => op.id)
          .join() !==
        next.operations
          .filter((op) => op.kind === 'result')
          .map((op) => op.id)
          .join();
      snapshot = next;
      state.projection!.queue(next);
      state.lease!.cancelRestrictedGesture!(next.layers.filter((layer) => !layer.deleted));
      if (transaction.origin !== history.origin && (structure || results) && port.busy()) state.lease!.cancelGesture!();
      state.projection!.flush();
      if (transaction.origin === history.origin) presentation.changed();
      refresh();
    } catch (error) {
      freeze(error);
    }
  };
  options.doc.on('afterTransaction', observe);
  return { dispose: () => options.doc.off('afterTransaction', observe), snapshot: () => snapshot };
}
