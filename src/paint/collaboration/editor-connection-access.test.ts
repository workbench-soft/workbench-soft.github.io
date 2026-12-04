import * as Y from 'yjs';
import { afterEach, describe, expect, it } from 'vitest';
import { createSharedMetadata } from './shared-metadata';
import { getEditorStatus } from './editor-status';
import { editorFixture, exchange, inkId, peerDocument, sharedFixtureDocument } from './editor-connection-fixture';
import type { SharedEditorConnectionOptions } from './editor-connection-types';
import type { SharedRole } from './editor-port';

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
  it('blocks viewer tools, undo and direct commit-port bypasses and repairs rejected pixels', async () => {
    const viewer = create(undefined, { role: () => 'viewer' });
    await viewer.mount();
    expect(viewer.commands().access('brush').allowed).toBe(false);
    expect(viewer.commands().access('hand').allowed).toBe(true);
    viewer.commands().undo();
    viewer.commit(0, [255, 0, 0, 255]);
    expect(viewer.doc.getArray('paint:raster:v1')).toHaveLength(0);
    expect(viewer.pixels.get(inkId)).toEqual(new Uint8ClampedArray(32));
    expect(viewer.connection.getSnapshot().status).toBe('blocked');
    expect(viewer.errors).toHaveBeenCalledOnce();
  });

  it('rechecks permissions after a mid-gesture role change and keeps rejected edits out of Yjs', async () => {
    const peer = create();
    await peer.mount();
    peer.commit(0, [90, 0, 0, 255]);
    peer.role('viewer');
    expect(peer.commands().canUndo()).toBe(false);
    expect(peer.commands().canRedo()).toBe(false);
    peer.commands().undo();
    peer.commit(1, [0, 255, 0, 255]);
    expect(peer.doc.getArray('paint:raster:v1')).toHaveLength(1);
    expect(Array.from(peer.pixels.get(inkId)!.subarray(0, 8))).toEqual([90, 0, 0, 255, 0, 0, 0, 0]);
    expect(getEditorStatus(peer.target).getSnapshot()).toMatchObject({ role: 'viewer', pendingOperations: 1 });
  });

  it('freezes a revoked or invalid role without throwing from a session refresh', async () => {
    let role: SharedRole = 'editor';
    const peer = create(undefined, { role: () => role });
    await peer.mount();
    role = 'revoked' as SharedRole;
    expect(() => peer.connection.refresh()).not.toThrow();
    expect(peer.commands().access('brush').allowed).toBe(false);
    expect(peer.connection.getSnapshot().status).toBe('blocked');
  });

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

  it('rejects unsupported raster operations without recording them', async () => {
    const peer = create();
    await peer.mount();
    peer.commit(4, [20, 10, 0, 255], 'clone');
    expect(peer.doc.getArray('paint:raster:v1')).toHaveLength(0);
    expect(peer.pixels.get(inkId)).toEqual(new Uint8ClampedArray(32));
    expect(peer.connection.getSnapshot().status).toBe('blocked');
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
