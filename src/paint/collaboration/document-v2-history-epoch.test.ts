import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { v2Document, v2Id, v2Layer, v2Member, v2Operations, v2Peer, v2PeerDocument } from './document-v2-fixture';
import { createDocumentV2History } from './document-v2-history';
import { documentV2Roots } from './document-v2-types';

const entry = (doc: Y.Doc, id = v2Layer) => doc.getMap<Y.Map<unknown>>(documentV2Roots.layers).get(id)!;
const exchange = (a: Y.Doc, b: Y.Doc) => {
  Y.applyUpdate(a, Y.encodeStateAsUpdate(b));
  Y.applyUpdate(b, Y.encodeStateAsUpdate(a));
};

describe('Version two guarded local history', () => {
  it('undoes only its own operation while retaining peer contributions and clears history at reload/epoch boundaries', () => {
    const doc = v2Document(),
      peer = v2PeerDocument(doc);
    const history = createDocumentV2History(doc, { epoch: 1, revision: () => null });
    history.transact(() => v2Operations(doc).push([patch(10, v2Member)]));
    exchange(doc, peer);
    v2Operations(peer).push([patch(11, v2Peer)]);
    exchange(doc, peer);
    expect(history.undo()).toBe(true);
    expect(
      v2Operations(doc)
        .toArray()
        .map((value) => value.id),
    ).toEqual([v2Id(11)]);
    history.redo();
    expect(v2Operations(doc).length).toBe(2);
    history.destroy();
    const reloaded = createDocumentV2History(doc, { epoch: 1, revision: () => 5 });
    expect(reloaded.canUndo()).toBe(false);
    reloaded.transact(() => entry(doc).set('opacity', 0.5));
    doc.getMap(documentV2Roots.metadata).set('epoch', 2);
    expect(reloaded.canUndo()).toBe(false);
    expect(reloaded.canRedo()).toBe(false);
    expect(() => reloaded.transact(() => entry(doc).set('opacity', 1))).toThrow('expired generation');
    reloaded.destroy();
    doc.destroy();
    peer.destroy();
  });
});
const patch = (id: number, author: string, layerId = v2Layer) => ({
  id: v2Id(id),
  author,
  epoch: 1,
  layerId,
  kind: 'patch' as const,
  patch: { pixelCount: 8, runs: [{ start: 0, rgba: new Uint8Array([255, 0, 0, 255]) }] },
});
