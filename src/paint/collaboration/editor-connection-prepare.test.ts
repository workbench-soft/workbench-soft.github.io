import * as Y from 'yjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { editorFixture, sharedFixtureDocument } from './editor-connection-fixture';
import { getEditorStatus } from './editor-status';
import type { SharedRole } from './editor-port';

const peers: ReturnType<typeof editorFixture>[] = [];
const create = () => {
  const peer = editorFixture(sharedFixtureDocument());
  peers.push(peer);
  return peer;
};
function preparation() {
  let resolve: () => void;
  let reject: (error: unknown) => void;
  const promise = new Promise<void>((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { prepare: vi.fn(() => promise), resolve: () => resolve(), reject: () => reject(new Error('Save failed')) };
}
afterEach(() => {
  for (const peer of peers.splice(0)) peer.dispose();
  vi.restoreAllMocks();
});

describe('Shared editor preparation and cleanup', () => {
  it('awaits the local checkpoint and attaches exactly once with the latest role', async () => {
    const peer = create();
    const checkpoint = preparation();
    peer.mountEditor(checkpoint.prepare);
    peer.mountCommits();
    peer.mountCommits();
    expect(checkpoint.prepare).toHaveBeenCalledOnce();
    expect(peer.attach).not.toHaveBeenCalled();
    peer.role('viewer');
    checkpoint.resolve();
    expect(await peer.connection.ready).toBe(true);
    expect(peer.attach).toHaveBeenCalledOnce();
    expect(peer.commands().access('brush').allowed).toBe(false);
    expect(getEditorStatus(peer.target).getSnapshot()?.role).toBe('viewer');
  });

  it.each(['resolve', 'reject'] as const)('ignores preparation %s after cancellation', async (completion) => {
    const peer = create();
    const checkpoint = preparation();
    peer.mountEditor(checkpoint.prepare);
    peer.mountCommits();
    peer.connection.dispose();
    checkpoint[completion]();
    expect(await peer.connection.ready).toBe(false);
    await Promise.resolve();
    expect(peer.attach).not.toHaveBeenCalled();
    expect(peer.errors).not.toHaveBeenCalled();
    expect(peer.connection.getSnapshot().status).toBe('disposed');
  });

  it('reports failed preparation without attaching or capturing shared artwork', async () => {
    const peer = create();
    const checkpoint = preparation();
    peer.mountEditor(checkpoint.prepare);
    peer.mountCommits();
    checkpoint.reject();
    expect(await peer.connection.ready).toBe(false);
    expect(peer.attach).not.toHaveBeenCalled();
    expect(peer.errors).toHaveBeenCalledOnce();
    expect(peer.connection.getSnapshot()).toEqual({ status: 'blocked', error: 'Save failed' });
  });

  it('fails closed when access is revoked before preparation finishes', async () => {
    const peer = create();
    const checkpoint = preparation();
    peer.mountEditor(checkpoint.prepare);
    peer.mountCommits();
    peer.role('revoked' as SharedRole);
    checkpoint.resolve();
    expect(await peer.connection.ready).toBe(false);
    expect(peer.attach).not.toHaveBeenCalled();
    expect(peer.errors).toHaveBeenCalledOnce();
  });

  it('releases the UndoManager and subscriptions even when engine detach reports failure', async () => {
    const destroyed = vi.spyOn(Y.UndoManager.prototype, 'destroy');
    const peer = create();
    await peer.mount();
    peer.detach.mockImplementationOnce(() => {
      throw new Error('Gesture cancellation failed');
    });
    expect(() => peer.connection.dispose()).toThrow('Gesture cancellation failed');
    expect(destroyed).toHaveBeenCalledOnce();
    expect(getEditorStatus(peer.target).getSnapshot()).toBeNull();
    expect(() => peer.connection.dispose()).not.toThrow();
    peer.commit(0, [100, 0, 0, 255]);
    expect(peer.doc.getArray('paint:raster:v1')).toHaveLength(0);
  });
});
