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
});
