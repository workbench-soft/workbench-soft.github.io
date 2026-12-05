import { afterEach, describe, expect, it } from 'vitest';
import { editorFixture, inkId, sharedFixtureDocument } from './editor-connection-fixture';
import { getEditorStatus, publishEditorStatus } from './editor-status';
import { createSharedMetadata } from './shared-metadata';

const peers: ReturnType<typeof editorFixture>[] = [];
const create = (doc = sharedFixtureDocument(), options = {}) => {
  const peer = editorFixture(doc, options);
  peers.push(peer);
  return peer;
};
afterEach(() => {
  for (const peer of peers.splice(0)) peer.dispose();
});

describe('Shared Canvas editor connection', () => {
  it('waits for both ports, attaches once and releases only its own resources', async () => {
    const peer = create();
    peer.mountEditor();
    expect(peer.attach).not.toHaveBeenCalled();
    peer.mountCommits();
    expect(await peer.connection.ready).toBe(true);
    expect(peer.attach).toHaveBeenCalledOnce();
    peer.commit(0, [120, 0, 0, 255]);
    expect(peer.commands().canUndo()).toBe(true);
    expect(getEditorStatus(peer.target).getSnapshot()).toMatchObject({ pendingOperations: 1, durable: false });
    peer.connection.dispose();
    peer.connection.dispose();
    expect(peer.detach).toHaveBeenCalledOnce();
    expect(getEditorStatus(peer.target).getSnapshot()).toBeNull();
    expect(peer.doc.isDestroyed).toBe(false);
    peer.commit(1, [0, 120, 0, 255]);
    expect(peer.doc.getArray('paint:raster:v1')).toHaveLength(1);
  });

  it('cancels a pending attachment without reading artwork or touching the editor', async () => {
    const peer = create();
    peer.connection.dispose();
    peer.mountEditor();
    peer.mountCommits();
    expect(await peer.connection.ready).toBe(false);
    expect(peer.attach).not.toHaveBeenCalled();
    expect(peer.connection.getSnapshot().status).toBe('disposed');
  });

  it('honors a leave requested during startup without reviving the disposed attachment', async () => {
    const peer = create();
    const status = getEditorStatus(peer.target);
    const stop = status.subscribe(() => {
      if (status.getSnapshot()) status.leave();
    });
    expect(await peer.mount()).toBe(false);
    expect(peer.connection.getSnapshot().status).toBe('disposed');
    expect(peer.detach).toHaveBeenCalledOnce();
    expect(status.getSnapshot()).toBeNull();
    stop();
  });

  it('keeps startup conflicts blocked and unwinds a failed status attachment', async () => {
    const conflicting = create();
    const status = getEditorStatus(conflicting.target);
    const stop = status.subscribe(() => {
      if (status.getSnapshot()?.error === null)
        createSharedMetadata(conflicting.doc).update(inkId, { name: 'Changed during attachment' });
    });
    expect(await conflicting.mount()).toBe(true);
    expect(conflicting.connection.getSnapshot().status).toBe('blocked');
    expect(conflicting.commands().access('brush').allowed).toBe(false);
    stop();
    const duplicate = create();
    const owner = publishEditorStatus(duplicate.target, {}, { leave() {}, exportProject() {} });
    expect(await duplicate.mount()).toBe(false);
    expect(duplicate.detach).toHaveBeenCalledOnce();
    expect(getEditorStatus(duplicate.target).getSnapshot()).not.toBeNull();
    duplicate.commit(0, [255, 0, 0, 255]);
    expect(duplicate.doc.getArray('paint:raster:v1')).toHaveLength(0);
    owner.dispose();
  });
});
