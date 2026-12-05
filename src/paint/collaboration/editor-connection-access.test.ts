import { afterEach, describe, expect, it } from 'vitest';
import { editorFixture, inkId, sharedFixtureDocument } from './editor-connection-fixture';
import type { SharedEditorConnectionOptions } from './editor-connection-types';
import type { SharedRole } from './editor-port';
import { getEditorStatus } from './editor-status';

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

  it('rejects unsupported raster operations without recording them', async () => {
    const peer = create();
    await peer.mount();
    peer.commit(4, [20, 10, 0, 255], 'clone');
    expect(peer.doc.getArray('paint:raster:v1')).toHaveLength(0);
    expect(peer.pixels.get(inkId)).toEqual(new Uint8ClampedArray(32));
    expect(peer.connection.getSnapshot().status).toBe('blocked');
  });
});
