import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import {
  v2AddLayer,
  v2Document,
  v2Id,
  v2Layer,
  v2LayerValue,
  v2Operations,
  v2Peer,
  v2PeerDocument,
} from './document-v2-fixture';
import { createDocumentV2History } from './document-v2-history';
import { documentV2Roots } from './document-v2-types';

const entry = (doc: Y.Doc, id = v2Layer) => doc.getMap<Y.Map<unknown>>(documentV2Roots.layers).get(id)!;
const exchange = (a: Y.Doc, b: Y.Doc) => {
  Y.applyUpdate(a, Y.encodeStateAsUpdate(b));
  Y.applyUpdate(b, Y.encodeStateAsUpdate(a));
};

describe('Version two guarded local history', () => {
  it.each(['metadata', 'patch'] as const)(
    'never tombstones a locally added layer after peer %s contribution',
    (kind) => {
      const doc = v2Document(),
        peer = v2PeerDocument(doc),
        added = 'b'.repeat(32);
      const history = createDocumentV2History(doc, { epoch: 1, revision: () => 5 });
      history.transact(() => v2AddLayer(doc, v2LayerValue({ id: added })));
      exchange(doc, peer);
      if (kind === 'metadata') entry(peer, added).set('opacity', 0.5);
      else v2Operations(peer).push([patch(11, v2Peer, added)]);
      exchange(doc, peer);
      expect(history.canUndo()).toBe(false);
      expect(history.undo()).toBe(false);
      expect(entry(doc, added).get('deleted')).toBe(false);
      expect(entry(doc, added).get('opacity')).toBe(kind === 'metadata' ? 0.5 : 1);
      history.destroy();
      doc.destroy();
      peer.destroy();
    },
  );

  it('uses stable tombstones for layer-add undo/redo and requires a confirmed revision for structural changes', () => {
    const doc = v2Document(),
      added = 'b'.repeat(32);
    let revision: number | null = 2;
    const history = createDocumentV2History(doc, { epoch: 1, revision: () => revision });
    history.transact(() => v2AddLayer(doc, v2LayerValue({ id: added })));
    const original = entry(doc, added);
    revision = null;
    expect(history.canUndo()).toBe(false);
    expect(history.undo()).toBe(false);
    revision = 3;
    expect(history.undo()).toBe(true);
    expect(entry(doc, added)).toBe(original);
    expect(original.get('deleted')).toBe(true);
    expect(history.redo()).toBe(true);
    expect(original.get('deleted')).toBe(false);
    history.destroy();
    doc.destroy();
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
