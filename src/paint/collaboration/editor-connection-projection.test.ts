import { afterEach, describe, expect, it } from 'vitest';
import * as Y from 'yjs';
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
