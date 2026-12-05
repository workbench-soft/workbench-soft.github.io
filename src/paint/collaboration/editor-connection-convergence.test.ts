import { afterEach, describe, expect, it } from 'vitest';
import { editorFixture, exchange, inkId, peerDocument, sharedFixtureDocument } from './editor-connection-fixture';
import { getEditorStatus } from './editor-status';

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
});
