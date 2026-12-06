import { afterEach, describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { editorFixture, exchange, inkId, peerDocument, sharedFixtureDocument } from './editor-connection-fixture';
import type { SharedEditorConnectionOptions } from './editor-connection-types';
import { getEditorStatus } from './editor-status';
import { createSharedMetadata } from './shared-metadata';

const peers: ReturnType<typeof editorFixture>[] = [];
const create = (doc = sharedFixtureDocument(), options: Partial<SharedEditorConnectionOptions> = {}) => {
  const peer = editorFixture(doc, options);
  peers.push(peer);
  return peer;
};
afterEach(() => {
  for (const peer of peers.splice(0)) peer.dispose();
});

describe('Shared editor access and recovery', () => {
  it('freezes unsupported structural changes and prevents subsequent local commits', async () => {
    const a = create();
    const b = create(peerDocument(a.doc));
    await Promise.all([a.mount(), b.mount()]);
    a.commit(0, [90, 0, 0, 255]);
    exchange(a.doc, b.doc);
    createSharedMetadata(b.doc).update(inkId, { name: 'Renamed remotely' });
    exchange(a.doc, b.doc);
    expect(a.connection.getSnapshot().status).toBe('blocked');
    expect(a.commands().access('brush').allowed).toBe(false);
    expect(a.commands().access('eyedropper').allowed).toBe(true);
    expect(a.commands().canUndo()).toBe(false);
    a.commit(4, [0, 255, 0, 255]);
    expect(a.doc.getArray('paint:raster:v1')).toHaveLength(1);
    expect(getEditorStatus(a.target).getSnapshot()?.error).toBe('conflict');
  });

  it('reports malformed remote raster updates and preserves the last projected canvas', async () => {
    const a = create();
    const remote = peerDocument(a.doc);
    await a.mount();
    remote
      .getArray('paint:raster:v1')
      .push([{ layerId: inkId, patch: { pixelCount: 8, runs: [{ start: 7, rgba: new Uint8Array(8) }] } }]);
    expect(() => Y.applyUpdate(a.doc, Y.encodeStateAsUpdate(remote))).not.toThrow();
    expect(a.connection.getSnapshot().status).toBe('blocked');
    expect(a.pixels.get(inkId)).toEqual(new Uint8ClampedArray(32));
    expect(a.errors).toHaveBeenCalledOnce();
    remote.destroy();
  });

  it('rejects missing metadata, incorrect base bytes and orphan raster records before attachment', async () => {
    const absent = create(new Y.Doc());
    const badBase = create(undefined, { readBase: () => new Uint8ClampedArray(4) });
    const orphan = create();
    orphan.doc.getArray('paint:raster:v1').push([{ layerId: 'f'.repeat(32), patch: { pixelCount: 8, runs: [] } }]);
    for (const peer of [absent, badBase, orphan]) {
      expect(await peer.mount()).toBe(false);
      expect(peer.attach).not.toHaveBeenCalled();
      expect(peer.errors).toHaveBeenCalledOnce();
      expect(peer.connection.getSnapshot().status).toBe('blocked');
    }
  });

  it('keeps owned immutable base pixels when the external loader reuses its buffer', async () => {
    const base = new Uint8ClampedArray(32).fill(80);
    const peer = create(undefined, { readBase: () => base });
    await peer.mount();
    base.fill(0);
    peer.commit(0, [255, 0, 0, 255]);
    peer.commands().undo();
    expect(peer.pixels.get(inkId)).toEqual(new Uint8ClampedArray(32).fill(80));
  });
});
