import * as Y from 'yjs';
import { documentV2Roots, type DocumentV2Layer, type DocumentV2Operation } from './document-v2-types';

export const v2Member = '00000000-0000-4000-8000-000000000001';
export const v2Peer = '00000000-0000-4000-8000-000000000002';
export const v2Layer = 'a'.repeat(32);
export const v2Id = (index: number) => '00000000-0000-4000-8000-' + index.toString().padStart(12, '0');
export function v2LayerValue(changes: Partial<DocumentV2Layer> = {}): DocumentV2Layer {
  return {
    id: v2Layer,
    name: 'Ink',
    visible: true,
    locked: false,
    opacity: 1,
    blend: 'source-over',
    asset: null,
    order: 0,
    deleted: false,
    createdBy: v2Member,
    object: null,
    ...changes,
  };
}
export function v2AddLayer(doc: Y.Doc, value: DocumentV2Layer) {
  const entry = new Y.Map<unknown>();
  for (const [key, field] of Object.entries(value)) if (key !== 'id') entry.set(key, field);
  doc.getMap(documentV2Roots.layers).set(value.id, entry);
}
export function v2Document(width = 4, height = 2) {
  const doc = new Y.Doc();
  const metadata = doc.getMap(documentV2Roots.metadata);
  metadata.set('header', { version: 1, width, height });
  metadata.set('epoch', 1);
  v2AddLayer(doc, v2LayerValue());
  return doc;
}
export const v2Operations = (doc: Y.Doc) => doc.getArray<DocumentV2Operation>(documentV2Roots.raster);
export const v2PeerDocument = (doc: Y.Doc) => {
  const peer = new Y.Doc();
  Y.applyUpdate(peer, Y.encodeStateAsUpdate(doc));
  return peer;
};
