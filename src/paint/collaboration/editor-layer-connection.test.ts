import { afterEach, describe, expect, it } from 'vitest';
import { editorFixture, exchange, inkId, peerDocument, sharedFixtureDocument } from './editor-connection-fixture';
import { getEditorStatus } from './editor-status';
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
});
