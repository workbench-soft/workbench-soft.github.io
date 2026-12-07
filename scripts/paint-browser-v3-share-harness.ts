import * as Y from 'yjs';
import { getPaintPort } from '../public/paint/modules/paint-port-registry.js';
import type { ShareSourcePort } from '../src/paint/collaboration/share-source-types';
import { captureRoomSourceV3 } from '../src/paint/collaboration/room-v3-initial-document';
import { readDocumentV3 } from '../src/paint/collaboration/document-v3-read';
import { prepareDocumentV3Projection } from '../src/paint/collaboration/document-v3-projection';

export async function capture() {
  const port = getPaintPort(document, 'sharing-source') as ShareSourcePort;
  const legacy = await port.preview();
  const preview = await port.preview(3);
  const source = port.capture(preview.id, 3);
  const staged = await captureRoomSourceV3(source, 'browser-share', crypto.randomUUID());
  const doc = new Y.Doc();
  try {
    Y.applyUpdate(doc, staged.document);
    const restored = await prepareDocumentV3Projection(
      readDocumentV3(doc),
      async (digest) => staged.assets.get(digest)!.bytes,
      new AbortController().signal,
    );
    const layer = restored.document.layers[0]!;
    return {
      legacy,
      preview,
      assets: staged.assets.size,
      pixel: Array.from(layer.pixels.slice(480, 484)),
      layer: layer.colorCorrection,
      composition: restored.document.compositionCorrection,
    };
  } finally {
    doc.destroy();
  }
}
