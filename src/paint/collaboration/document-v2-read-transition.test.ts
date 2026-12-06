import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { v2AddLayer, v2Document, v2Layer, v2LayerValue, v2PeerDocument } from './document-v2-fixture';
import { readDocumentV2 } from './document-v2-read';
import { validateDocumentV2Transition } from './document-v2-transition';
import { documentV2Roots } from './document-v2-types';

describe('Version two shared document validation', () => {
  it('allows stable additions but rejects physical deletion, immutable replacement and generation mixing', () => {
    const doc = v2Document();
    const before = readDocumentV2(doc);
    v2AddLayer(doc, v2LayerValue({ id: 'b'.repeat(32) }));
    expect(() => validateDocumentV2Transition(before, readDocumentV2(doc))).not.toThrow();
    for (const change of [
      (peer: Y.Doc) => peer.getMap(documentV2Roots.layers).delete(v2Layer),
      (peer: Y.Doc) =>
        peer.getMap<Y.Map<unknown>>(documentV2Roots.layers).get(v2Layer)!.set('object', { objectLayer: true }),
      (peer: Y.Doc) => peer.getMap(documentV2Roots.metadata).set('epoch', 2),
    ]) {
      const peer = v2PeerDocument(doc);
      change(peer);
      expect(() => validateDocumentV2Transition(before, readDocumentV2(peer))).toThrow();
      peer.destroy();
    }
    doc.destroy();
  });
});
