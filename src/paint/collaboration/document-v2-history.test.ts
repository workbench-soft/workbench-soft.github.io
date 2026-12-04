import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { getDocumentV2Conditions } from './document-v2-context';
import { v2Document, v2Id, v2Layer, v2Member, v2Operations, v2PeerDocument } from './document-v2-fixture';
import { createDocumentV2History } from './document-v2-history';
import { readDocumentV2 } from './document-v2-read';
import { documentV2Roots } from './document-v2-types';

const entry = (doc: Y.Doc, id = v2Layer) => doc.getMap<Y.Map<unknown>>(documentV2Roots.layers).get(id)!;
const exchange = (a: Y.Doc, b: Y.Doc) => {
  Y.applyUpdate(a, Y.encodeStateAsUpdate(b));
  Y.applyUpdate(b, Y.encodeStateAsUpdate(a));
};

describe('Version two guarded local history', () => {
  it('groups a result and its layer fields into one undo update with persisted revision guards', () => {
    const doc = v2Document();
    const history = createDocumentV2History(doc, { epoch: 1, revision: () => 5 });
    const contexts: unknown[] = [];
    doc.on('update', (_bytes, _origin, _doc, transaction) => contexts.push(getDocumentV2Conditions(transaction)));
    history.transact(
      () => {
        entry(doc).set('name', 'Changed');
        v2Operations(doc).push([result(10)]);
      },
      { expectedRevision: 4 },
    );
    expect(contexts).toHaveLength(1);
    history.undo();
    expect(contexts).toHaveLength(2);
    expect(contexts[1]).toMatchObject({ epoch: 1, expectedRevision: 5, guards: [{ layerId: v2Layer, field: 'name' }] });
    expect(entry(doc).get('name')).toBe('Ink');
    expect(v2Operations(doc).length).toBe(0);
    history.redo();
    expect(contexts).toHaveLength(3);
    expect(entry(doc).get('name')).toBe('Changed');
    expect(v2Operations(doc).toArray()).toEqual([result(10)]);
    history.destroy();
    doc.destroy();
  });

  it('preserves equal-value peer metadata overwrites and guards only own fields during offline undo', () => {
    const doc = v2Document(),
      peer = v2PeerDocument(doc);
    const history = createDocumentV2History(doc, { epoch: 1, revision: () => null });
    history.transact(() => {
      entry(doc).set('name', 'Mine');
      entry(doc).set('opacity', 0.5);
    });
    exchange(doc, peer);
    entry(peer).set('name', 'Peer');
    entry(peer).set('name', 'Mine');
    exchange(doc, peer);
    let context: unknown;
    doc.on('update', (_bytes, _origin, _doc, transaction) => {
      context = getDocumentV2Conditions(transaction);
    });
    expect(history.undo()).toBe(true);
    expect(context).toMatchObject({ epoch: 1, guards: [{ layerId: v2Layer, field: 'opacity' }] });
    expect(context).not.toHaveProperty('expectedRevision');
    expect(entry(doc).get('name')).toBe('Mine');
    expect(entry(doc).get('opacity')).toBe(1);
    exchange(doc, peer);
    expect(readDocumentV2(doc).layers).toEqual(readDocumentV2(peer).layers);
    history.destroy();
    doc.destroy();
    peer.destroy();
  });
});
const result = (id: number) => ({
  id: v2Id(id),
  author: v2Member,
  epoch: 1,
  layerId: v2Layer,
  kind: 'result' as const,
  asset: 'f'.repeat(64),
  rect: { x: 0, y: 0, w: 1, h: 1 },
  mask: null,
  object: null,
  basedOnRevision: 4,
});
