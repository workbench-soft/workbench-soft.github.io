import * as Y from 'yjs';
import { afterEach, describe, expect, it } from 'vitest';
import { getEditorStatus, publishEditorStatus } from './editor-status';
import { createSharedMetadata } from './shared-metadata';
import { editorFixture, exchange, inkId, peerDocument, sharedFixtureDocument } from './editor-connection-fixture';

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

  it('replays a peer update received synchronously during attachment', async () => {
    const peer = create();
    const status = getEditorStatus(peer.target);
    let delivered = false;
    const stop = status.subscribe(() => {
      if (delivered || !status.getSnapshot()) return;
      delivered = true;
      peer.doc
        .getArray('paint:raster:v1')
        .push([
          { layerId: inkId, patch: { pixelCount: 8, runs: [{ start: 2, rgba: new Uint8Array([100, 0, 0, 255]) }] } },
        ]);
    });
    expect(await peer.mount()).toBe(true);
    expect(Array.from(peer.pixels.get(inkId)!.slice(8, 12))).toEqual([100, 0, 0, 255]);
    expect(peer.commands().canUndo()).toBe(false);
    stop();
  });

  it('converges concurrent overlapping/disjoint strokes and preserves peer edits through own undo/redo', async () => {
    const a = create();
    const b = create(peerDocument(a.doc));
    await Promise.all([a.mount(), b.mount()]);
    a.commit(0, [255, 0, 0, 255, 255, 0, 0, 255]);
    b.commit(1, [0, 0, 255, 255]);
    b.commit(7, [0, 180, 0, 255], 'pencil');
    exchange(a.doc, b.doc);
    expect(a.pixels.get(inkId)).toEqual(b.pixels.get(inkId));
    const converged = new Uint8ClampedArray(a.pixels.get(inkId)!);
    a.commands().undo();
    exchange(a.doc, b.doc);
    expect(Array.from(a.pixels.get(inkId)!.subarray(0, 8))).toEqual([0, 0, 0, 0, 0, 0, 255, 255]);
    expect(a.pixels.get(inkId)).toEqual(b.pixels.get(inkId));
    expect(a.commands().canUndo()).toBe(false);
    expect(b.commands().canUndo()).toBe(true);
    a.commands().redo();
    exchange(a.doc, b.doc);
    expect(a.pixels.get(inkId)).toEqual(converged);
    expect(b.pixels.get(inkId)).toEqual(converged);
    expect(getEditorStatus(a.target).getSnapshot()).toMatchObject({ pendingOperations: 3, durable: false });
    expect(a.errors).not.toHaveBeenCalled();
    expect(b.errors).not.toHaveBeenCalled();
  });

  it('undoes an overlapping eraser without erasing another author’s stroke', async () => {
    const a = create();
    const b = create(peerDocument(a.doc));
    await Promise.all([a.mount(), b.mount()]);
    a.commit(3, [255, 0, 0, 255]);
    exchange(a.doc, b.doc);
    b.commit(3, [0, 0, 0, 0], 'eraser');
    exchange(a.doc, b.doc);
    expect(a.pixels.get(inkId)!.slice(12, 16)).toEqual(new Uint8ClampedArray(4));
    b.commands().undo();
    exchange(a.doc, b.doc);
    expect(Array.from(a.pixels.get(inkId)!.slice(12, 16))).toEqual([255, 0, 0, 255]);
    expect(b.pixels.get(inkId)).toEqual(a.pixels.get(inkId));
  });

  it('defers remote projection while a preview is busy, then merges offline divergent and duplicate delivery', async () => {
    const a = create();
    const b = create(peerDocument(a.doc));
    await Promise.all([a.mount(), b.mount()]);
    a.busy(true);
    b.commit(2, [0, 0, 255, 255]);
    Y.applyUpdate(a.doc, Y.encodeStateAsUpdate(b.doc));
    expect(a.apply).not.toHaveBeenCalled();
    a.busy(false);
    a.commit(5, [255, 0, 0, 255]);
    a.commands().flush();
    exchange(a.doc, b.doc);
    exchange(a.doc, b.doc);
    expect(a.pixels.get(inkId)).toEqual(b.pixels.get(inkId));
    expect(a.doc.getArray('paint:raster:v1')).toHaveLength(2);
    expect(Array.from(a.pixels.get(inkId)!.slice(8, 12))).toEqual([0, 0, 255, 255]);
    expect(Array.from(a.pixels.get(inkId)!.slice(20, 24))).toEqual([255, 0, 0, 255]);
  });

  it('reconstructs a fresh client solely from encoded state and immutable bases with empty local undo', async () => {
    const a = create();
    await a.mount();
    a.commit(4, [8, 30, 100, 255], 'fill');
    const encoded = Y.encodeStateAsUpdate(a.doc);
    const expected = new Uint8ClampedArray(a.pixels.get(inkId)!);
    a.connection.dispose();
    const doc = new Y.Doc();
    Y.applyUpdate(doc, encoded);
    const fresh = create(doc);
    expect(await fresh.mount()).toBe(true);
    expect(fresh.pixels.get(inkId)).toEqual(expected);
    expect(fresh.commands().canUndo()).toBe(false);
  });
});
