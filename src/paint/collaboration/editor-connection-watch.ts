import type * as Y from 'yjs';
import type { captureSharedEditorDocument } from './editor-connection-snapshot';

export function watchSharedEditor(
  doc: Y.Doc,
  initial: ReturnType<typeof captureSharedEditorDocument>,
  freeze: (error: unknown) => void,
  refresh: () => void,
) {
  const stopMetadata = initial.metadata.subscribe(() => {
    try {
      if (JSON.stringify(initial.metadata.snapshot()) !== initial.signature)
        freeze(new Error('Shared document structure changed. Export your work or leave and rejoin.'));
    } catch (error) {
      freeze(error);
    }
  });
  // UndoManager updates its stacks after array observers. Refresh after that
  // transaction so toolbar availability reflects both local and remote changes.
  const afterTransaction = () => {
    try {
      initial.validateRaster();
    } catch (error) {
      freeze(error);
    }
    refresh();
  };
  doc.on('afterTransaction', afterTransaction);
  return () => {
    stopMetadata();
    doc.off('afterTransaction', afterTransaction);
  };
}
