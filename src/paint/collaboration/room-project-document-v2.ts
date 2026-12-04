import * as Y from 'yjs';
import { readDocumentV2 } from './document-v2-read';
import { documentV2Roots, type DocumentV2Header, type DocumentV2Layer } from './document-v2-types';

export function initialRoomDocumentV2(header: DocumentV2Header, layers: readonly DocumentV2Layer[], epoch = 1) {
  if (layers.some((layer) => layer.deleted) || new Set(layers.map((layer) => layer.id)).size !== layers.length)
    throw new TypeError('A new shared generation requires unique active layers.');
  const doc = new Y.Doc();
  try {
    doc.transact(() => {
      const metadata = doc.getMap(documentV2Roots.metadata);
      metadata.set('header', structuredClone(header));
      metadata.set('epoch', epoch);
      const records = doc.getMap<Y.Map<unknown>>(documentV2Roots.layers);
      for (const { id, ...properties } of layers)
        records.set(id, new Y.Map(Object.entries(structuredClone(properties))));
      doc.getArray(documentV2Roots.raster);
    });
    readDocumentV2(doc);
    const bytes = Y.encodeStateAsUpdate(doc);
    if (bytes.length > 524_288) throw new RangeError('A shared generation exceeds the initialization limit.');
    return bytes;
  } finally {
    doc.destroy();
  }
}
