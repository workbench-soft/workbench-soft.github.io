import { afterEach, describe, expect, it } from 'vitest';
import { editorFixture, exchange, inkId, peerDocument, sharedFixtureDocument } from './editor-connection-fixture';
import { createSharedMetadata } from './shared-metadata';

const otherId = 'f'.repeat(32);
const peers: ReturnType<typeof editorFixture>[] = [];
function documentWithLayers() {
  const doc = sharedFixtureDocument();
  createSharedMetadata(doc).add({
    id: otherId,
    name: 'Other',
    visible: true,
    locked: false,
    opacity: 1,
    blend: 'source-over',
    asset: null,
    order: 1,
  });
  return doc;
}
const create = (doc = documentWithLayers()) => {
  const peer = editorFixture(doc, {}, true);
  peers.push(peer);
  return peer;
};
afterEach(() => {
  for (const peer of peers.splice(0)) peer.dispose();
});

describe('Shared existing-layer metadata integration', () => {
  it.each([
    [1, 2],
    [2, 1],
  ])('converges concurrent tied-rank moves with client IDs %s/%s', async (firstId, secondId) => {
    const a = create();
    const metadata = createSharedMetadata(a.doc);
    metadata.move(otherId, 0);
    metadata.add({ ...metadata.snapshot().layers[0]!, id: 'e'.repeat(32), name: 'Third', order: 0 });
    const b = create(peerDocument(a.doc));
    a.doc.clientID = firstId;
    b.doc.clientID = secondId;
    await Promise.all([a.mount(), b.mount()]);
    a.commands().layers!.move(inkId, 'e'.repeat(32));
    b.commands().layers!.move(otherId, inkId);
    exchange(a.doc, b.doc);
    expect(a.layers()).toEqual(b.layers());
    const fresh = create(peerDocument(a.doc));
    await fresh.mount();
    expect(fresh.layers()).toEqual(a.layers());
    expect(fresh.commands().canUndo()).toBe(false);
    a.commands().undo();
    exchange(a.doc, b.doc);
    expect(a.connection.getSnapshot()).toEqual({ status: 'connected', error: null });
    expect(b.connection.getSnapshot()).toEqual({ status: 'connected', error: null });
    expect(a.layers()).toEqual(b.layers());
    // Concurrent writes to one rank have a deterministic winner. Undo retains a
    // visible peer winner; otherwise it compensates our winning value with its
    // prior rank, without resurrecting a superseded peer operation.
    expect(a.layers().find((layer) => layer.id === otherId)!.order).toBe(firstId < secondId ? -1 : 0);
  });
});
