import type * as Y from 'yjs';
import type { captureSharedEditorDocument } from './editor-connection-snapshot';
import type { SharedLayer } from './layer-metadata';
import { compatibleSharedLayers } from './editor-layer-snapshot';

export function watchSharedEditor(
  doc: Y.Doc,
  initial: ReturnType<typeof captureSharedEditorDocument>,
  freeze: (error: unknown) => void,
  refresh: () => void,
  projectLayers?: (layers: readonly SharedLayer[]) => void,
) {
  let signature = initial.signature;
  const stopMetadata = initial.metadata.subscribe(() => {
    try {
      const snapshot = initial.metadata.snapshot();
      const next = JSON.stringify(snapshot);
      if (next === signature) return;
      if (!projectLayers) freeze(new Error('Shared document structure changed. Export your work or leave and rejoin.'));
      else {
        const layers = compatibleSharedLayers(initial.document, snapshot);
        signature = next;
        projectLayers(layers);
      }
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
