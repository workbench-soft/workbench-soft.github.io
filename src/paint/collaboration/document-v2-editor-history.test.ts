import { afterEach, describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import { v2EditorFixture } from './document-v2-editor-fixture';
import { v2AddLayer, v2Document, v2Layer, v2LayerValue, v2PeerDocument } from './document-v2-fixture';
import { documentV2Roots } from './document-v2-types';

const peers: ReturnType<typeof v2EditorFixture>[] = [];
afterEach(async () => {
  for (const peer of peers.splice(0)) await peer.dispose();
});
const fixture = (options: Parameters<typeof v2EditorFixture>[0] = {}) => {
  const value = v2EditorFixture(options);
  peers.push(value);
  return value;
};
const entry = (doc: Y.Doc, id = v2Layer) => doc.getMap<Y.Map<unknown>>(documentV2Roots.layers).get(id)!;
const exchange = (a: Y.Doc, b: Y.Doc) => {
  Y.applyUpdate(a, Y.encodeStateAsUpdate(b));
  Y.applyUpdate(b, Y.encodeStateAsUpdate(a));
};
const added = () => ({
  id: 'b'.repeat(32),
  name: 'Added',
  visible: true,
  locked: false,
  opacity: 1,
  blend: 'source-over' as const,
  order: 1,
  pixels: new Uint8ClampedArray(32),
  object: null,
});

describe('Actual v2 editor connection commands and projection', () => {
  it('normalizes insertion ranks atomically and guards those metadata inverses against later peer changes', async () => {
    const doc = v2Document(),
      third = 'c'.repeat(32);
    v2AddLayer(doc, v2LayerValue({ id: third, order: 0 }));
    const f = fixture({ doc });
    await f.mount();
    const updates = vi.fn();
    doc.on('update', updates);
    const ticket = f.commands().document!.begin('add');
    await f
      .commands()
      .document!.commit(ticket, { add: [{ ...added(), order: 1024 }], orders: [{ id: third, order: 2048 }] });
    await vi.waitFor(() => expect(f.view().layers).toHaveLength(3));
    expect(updates).toHaveBeenCalledOnce();
    expect(f.view().layers.map((layer) => layer.id)).toEqual([v2Layer, 'b'.repeat(32), third]);
    const peer = v2PeerDocument(doc);
    entry(peer, third).set('order', 4096);
    Y.applyUpdate(doc, Y.encodeStateAsUpdate(peer));
    f.commands().undo();
    await vi.waitFor(() => expect(f.view().layers).toHaveLength(2));
    expect(entry(doc, third).get('order')).toBe(4096);
    expect(entry(doc, 'b'.repeat(32)).get('deleted')).toBe(true);
    peer.destroy();
    doc.off('update', updates);
  });

  it('converges overlapping/disjoint peer strokes and removes only the local user’s edit on undo', async () => {
    const first = fixture(),
      second = fixture({ doc: v2PeerDocument(first.doc) });
    await Promise.all([first.mount(), second.mount()]);
    first.paint(0, [200, 0, 0, 255]);
    second.paint(0, [0, 0, 200, 255]);
    second.paint(1, [0, 200, 0, 255]);
    exchange(first.doc, second.doc);
    await vi.waitFor(() => expect(first.pixels()).toEqual(second.pixels()));
    await vi.waitFor(() => expect(first.commands().canUndo()).toBe(true));
    first.commands().undo();
    exchange(first.doc, second.doc);
    await vi.waitFor(() => expect(Array.from(first.pixels().slice(0, 8))).toEqual([0, 0, 200, 255, 0, 200, 0, 255]));
    await vi.waitFor(() => expect(first.pixels()).toEqual(second.pixels()));
    expect(first.errors).not.toHaveBeenCalled();
    expect(second.errors).not.toHaveBeenCalled();
  });
});
