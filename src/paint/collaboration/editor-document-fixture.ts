import * as Y from 'yjs';
import { createSharedMetadata } from './shared-metadata';

export const inkId = '0123456789abcdef0123456789abcdef';
export function sharedFixtureDocument() {
  const doc = new Y.Doc();
  const metadata = createSharedMetadata(doc);
  metadata.initialize({ version: 1, width: 4, height: 2 });
  metadata.add({
    id: inkId,
    name: 'Ink',
    visible: true,
    locked: false,
    opacity: 1,
    blend: 'source-over',
    asset: null,
    order: 0,
  });
  return doc;
}

export function peerDocument(doc: Y.Doc) {
  const peer = new Y.Doc();
  Y.applyUpdate(peer, Y.encodeStateAsUpdate(doc));
  return peer;
}

export function exchange(a: Y.Doc, b: Y.Doc) {
  Y.applyUpdate(a, Y.encodeStateAsUpdate(b));
  Y.applyUpdate(b, Y.encodeStateAsUpdate(a));
}
