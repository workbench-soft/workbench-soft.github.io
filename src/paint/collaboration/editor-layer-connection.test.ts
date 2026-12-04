import * as Y from 'yjs';
import { afterEach, describe, expect, it } from 'vitest';
import { createSharedMetadata } from './shared-metadata';
import { getEditorStatus } from './editor-status';
import { editorFixture, exchange, inkId, peerDocument, sharedFixtureDocument } from './editor-connection-fixture';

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
  it('projects concurrent independent properties without replacing pixel buffers or freezing', async () => {
    const a = create();
    const b = create(peerDocument(a.doc));
    await Promise.all([a.mount(), b.mount()]);
    const pixelsA = a.pixels.get(inkId);
    a.commands().layers!.update(inkId, { name: 'Named', opacity: 0.4, blend: 'multiply' });
    b.commands().layers!.update(inkId, { locked: true });
    exchange(a.doc, b.doc);
    expect(a.layers()).toEqual(b.layers());
    expect(a.layers()[0]).toMatchObject({ name: 'Named', opacity: 0.4, blend: 'multiply', locked: true });
    expect(a.pixels.get(inkId)).toBe(pixelsA);
    expect(a.apply).not.toHaveBeenCalled();
    expect(a.connection.getSnapshot().status).toBe('connected');
    expect(a.errors).not.toHaveBeenCalled();
  });

  it('uses one local undo sequence for raster, metadata and reorder while preserving peer changes', async () => {
    const a = create();
    const b = create(peerDocument(a.doc));
    await Promise.all([a.mount(), b.mount()]);
    a.commit(0, [100, 0, 0, 255]);
    a.commands().layers!.update(inkId, { name: 'Named ink', opacity: 0.4 });
    b.commands().layers!.update(otherId, { name: 'Peer layer' });
    exchange(a.doc, b.doc);
    a.commands().layers!.move(inkId, otherId);
    exchange(a.doc, b.doc);
    expect(a.layers().map((layer) => layer.id)).toEqual([otherId, inkId]);
    a.commands().undo();
    exchange(a.doc, b.doc);
    expect(a.layers().map((layer) => layer.id)).toEqual([inkId, otherId]);
    expect(a.layers()[0]!.name).toBe('Named ink');
    a.commands().undo();
    exchange(a.doc, b.doc);
    expect(a.layers()[0]).toMatchObject({ name: 'Ink', opacity: 1 });
    expect(a.layers()[1]!.name).toBe('Peer layer');
    expect(a.pixels.get(inkId)![0]).toBe(100);
    a.commands().undo();
    exchange(a.doc, b.doc);
    expect(a.pixels.get(inkId)![0]).toBe(0);
    expect(a.commands().canUndo()).toBe(false);
    a.commands().redo();
    a.commands().redo();
    a.commands().redo();
    exchange(a.doc, b.doc);
    expect(a.layers()).toEqual(b.layers());
    expect(a.layers()[0]!.name).toBe('Peer layer');
    expect(a.layers()[1]!.name).toBe('Named ink');
    expect(getEditorStatus(a.target).getSnapshot()).toMatchObject({ pendingOperations: 9, durable: false });
  });

  it('coalesces metadata during a gesture and flushes it before queued raster projection', async () => {
    const a = create();
    const b = create(peerDocument(a.doc));
    await Promise.all([a.mount(), b.mount()]);
    a.activate(inkId);
    a.busy(true);
    b.commands().layers!.update(otherId, { name: 'First name' });
    exchange(a.doc, b.doc);
    b.commands().layers!.update(otherId, { name: 'Latest name', opacity: 0.5 });
    exchange(a.doc, b.doc);
    b.commit(1, [0, 50, 100, 255]);
    exchange(a.doc, b.doc);
    expect(a.updateLayers).not.toHaveBeenCalled();
    expect(a.apply).not.toHaveBeenCalled();
    expect(() => a.commands().layers!.update(inkId, { opacity: 0.3 })).toThrow('Finish');
    a.busy(false);
    a.commands().flush();
    expect(a.updateLayers).toHaveBeenCalledOnce();
    expect(a.layers()[1]).toMatchObject({ name: 'Latest name', opacity: 0.5 });
    expect(a.updateLayers.mock.invocationCallOrder[0]).toBeLessThan(a.apply.mock.invocationCallOrder[0]!);
    expect(a.pixels.get(inkId)![5]).toBe(50);
  });

  it.each(['locked', 'hidden'])(
    'cancels an active gesture before projecting a remotely %s active layer',
    async (kind) => {
      const a = create();
      const b = create(peerDocument(a.doc));
      await Promise.all([a.mount(), b.mount()]);
      a.activate(inkId);
      a.busy(true);
      b.commands().layers!.update(inkId, kind === 'locked' ? { locked: true } : { visible: false });
      exchange(a.doc, b.doc);
      expect(a.cancelRestrictedGesture).toHaveBeenCalledOnce();
      expect(a.updateLayers).toHaveBeenCalledOnce();
      expect(a.layers()[0]).toMatchObject(kind === 'locked' ? { locked: true } : { visible: false });
      expect(a.commands().layers!.access().allowed).toBe(true);
      expect(a.connection.getSnapshot().status).toBe('connected');
      expect(a.doc.getArray('paint:raster:v1')).toHaveLength(0);
    },
  );

  it('blocks viewer and direct malformed property requests before mutation and ignores no-ops', async () => {
    const peer = create();
    await peer.mount();
    peer.commands().layers!.update(inkId, { name: 'Ink' });
    peer.commands().layers!.move(inkId, inkId);
    expect(peer.commands().canUndo()).toBe(false);
    expect(getEditorStatus(peer.target).getSnapshot()?.pendingOperations).toBe(0);
    expect(() => peer.commands().layers!.update(inkId, { asset: 'a'.repeat(64) } as never)).toThrow('Unsupported');
    expect(() => peer.commands().layers!.update(inkId, { opacity: NaN })).toThrow();
    peer.role('viewer');
    expect(peer.commands().layers!.access()).toEqual({ allowed: false, reason: 'View-only shared project.' });
    expect(() => peer.commands().layers!.update(inkId, { locked: true })).toThrow('View-only');
    expect(() => peer.commands().layers!.move(inkId, otherId)).toThrow('View-only');
    expect(createSharedMetadata(peer.doc).snapshot().layers[0]).toMatchObject({
      name: 'Ink',
      locked: false,
      opacity: 1,
    });
  });

  it('denies direct metadata commands when the authority getter throws after revocation', async () => {
    let revoked = false;
    const peer = editorFixture(
      documentWithLayers(),
      {
        role: () => {
          if (revoked) throw new Error('Access revoked');
          return 'editor';
        },
      },
      true,
    );
    peers.push(peer);
    await peer.mount();
    revoked = true;
    expect(peer.commands().layers!.access().allowed).toBe(false);
    expect(() => peer.commands().layers!.update(inkId, { name: 'Denied' })).toThrow('View-only');
    expect(() => peer.connection.refresh()).not.toThrow();
    expect(peer.commands().access('brush').allowed).toBe(false);
    expect(peer.commands().access('hand').allowed).toBe(true);
    expect(createSharedMetadata(peer.doc).snapshot().layers[0]!.name).toBe('Ink');
  });

  it.each(['membership', 'asset', 'dimensions'])('still freezes unsupported %s changes', async (kind) => {
    const peer = create();
    await peer.mount();
    if (kind === 'membership') createSharedMetadata(peer.doc).remove(otherId);
    else if (kind === 'asset')
      peer.doc.getMap<Y.Map<unknown>>('paint:layers:v1').get(inkId)!.set('asset', 'a'.repeat(64));
    else peer.doc.getMap('paint:metadata:v1').set('header', { version: 1, width: 5, height: 2 });
    expect(peer.connection.getSnapshot().status).toBe('blocked');
    expect(peer.commands().layers!.access().allowed).toBe(false);
    expect(peer.updateLayers).not.toHaveBeenCalled();
    expect(peer.errors).toHaveBeenCalledOnce();
  });

  it('freezes a failed atomic metadata projection and disposes its pending queue', async () => {
    const peer = create();
    await peer.mount();
    peer.updateLayers.mockImplementationOnce(() => {
      throw new Error('Surface changed');
    });
    createSharedMetadata(peer.doc).update(inkId, { name: 'Remote name' });
    expect(peer.connection.getSnapshot().status).toBe('blocked');
    expect(peer.errors).toHaveBeenCalledOnce();
    peer.commands().flush();
    expect(peer.updateLayers).toHaveBeenCalledOnce();
  });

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
