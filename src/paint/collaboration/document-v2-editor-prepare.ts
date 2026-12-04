import { readDocumentV2, type DocumentV2Snapshot } from './document-v2-read';
import { replayDocumentV2 } from './document-v2-replay';
import type { SharedCanvasDocument } from './editor-port';
import type { SharedEditorConnectionOptions } from './editor-connection-types';
import type { DocumentV2Capability } from './document-v2-editor-types';
import type { createSharedEditorPresentation } from './editor-connection-presentation';

export async function prepareDocumentV2Editor(
  options: SharedEditorConnectionOptions,
  capability: DocumentV2Capability,
  presentation: ReturnType<typeof createSharedEditorPresentation>,
  signal: AbortSignal,
) {
  let revision = 0;
  const duringSetup = () => {
    revision++;
  };
  options.doc.on('afterTransaction', duringSetup);
  let snapshot!: DocumentV2Snapshot, document!: SharedCanvasDocument;
  try {
    for (;;) {
      const before = revision;
      signal.throwIfAborted();
      presentation.role();
      snapshot = readDocumentV2(options.doc);
      await capability.ensureAssets(snapshot, signal);
      document = await replayDocumentV2(snapshot, capability.readAsset, signal);
      signal.throwIfAborted();
      presentation.role();
      if (before === revision) break;
    }
  } finally {
    options.doc.off('afterTransaction', duringSetup);
  }
  return { snapshot, document };
}
