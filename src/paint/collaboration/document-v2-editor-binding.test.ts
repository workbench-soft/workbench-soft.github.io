import * as Y from 'yjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { v2EditorFixture } from './document-v2-editor-fixture';
import { v2AddLayer, v2Document, v2Layer, v2LayerValue, v2Operations, v2PeerDocument } from './document-v2-fixture';
import { documentV2Roots } from './document-v2-types';
import { getEditorStatus } from './editor-status';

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
  it('verifies the new local asset manifest before projecting a nontransparent added layer', async () => {
    let manifest = new Set<string>();
    const f = fixture({
      capability: {
        ensureAssets: async (next) => {
          manifest = new Set(next.assets.keys());
        },
        readAsset: async (digest) => {
          if (!manifest.has(digest)) throw new Error('Asset has not been verified into this manifest.');
          return new Uint8Array(f.assets.get(digest)!);
        },
      },
    });
    await f.mount();
    const ticket = f.commands().document!.begin('add');
    const pixels = new Uint8ClampedArray(32);
    pixels.set([1, 2, 3, 255]);
    await f.commands().document!.commit(ticket, { add: [{ ...added(), pixels }] });
    await vi.waitFor(() => expect(f.view().layers).toHaveLength(2));
    expect(f.view().layers[1]!.pixels.slice(0, 4)).toEqual(new Uint8ClampedArray([1, 2, 3, 255]));
    expect(manifest.size).toBe(1);
    expect(f.errors).not.toHaveBeenCalled();
  });
  it('projects new stable layers and keeps sparse pixels and metadata in chronological own history', async () => {
    const f = fixture();
    expect(await f.mount()).toBe(true);
    const commands = f.commands(),
      ticket = commands.document!.begin('add');
    expect(await commands.document!.commit(ticket, { add: [added()] })).toBe(true);
    await vi.waitFor(() => expect(f.view().layers).toHaveLength(2));
    expect(f.attach).toHaveBeenCalledTimes(1);
    expect(f.replaceDocument).toHaveBeenCalledTimes(1);
    commands.layers!.update(v2Layer, { name: 'Named ink', opacity: 0.5 });
    const pixels = f.pixels();
    f.paint(0, [150, 0, 0, 255]);
    expect(f.apply).toHaveBeenCalled();
    expect(f.pixels()).toBe(pixels);
    expect(f.replaceDocument).toHaveBeenCalledTimes(1);
    expect(getEditorStatus(f.target).getSnapshot()?.pendingOperations).toBe(3);
    commands.undo();
    await vi.waitFor(() => expect(f.pixels()[0]).toBe(0));
    expect(f.view().layers.find((layer) => layer.id === v2Layer)?.name).toBe('Named ink');
    commands.undo();
    expect(f.view().layers.find((layer) => layer.id === v2Layer)).toMatchObject({ name: 'Ink', opacity: 1 });
    commands.undo();
    await vi.waitFor(() => expect(f.view().layers).toHaveLength(1));
    expect(entry(f.doc, 'b'.repeat(32)).get('deleted')).toBe(true);
    expect(f.errors).not.toHaveBeenCalled();
  });

  it('retains authoritative result pixels, editable text and original off-canvas sources', async () => {
    const f = fixture();
    await f.mount();
    const text = {
      value: 'Editable',
      font: 'Unavailable font',
      color: '#112233',
      x: -5,
      y: 1,
      sx: 1,
      sy: 1,
      size: 12,
      bold: true,
      italic: false,
    };
    const source = new Uint8ClampedArray([10, 20, 30, 255, 40, 50, 60, 255]);
    const ticket = f.commands().document!.begin('result');
    const complete = f.commands().document!.commit(ticket, {
      results: [
        {
          layerId: v2Layer,
          region: { x: 0, y: 0, w: 1, h: 1 },
          pixels: new Uint8ClampedArray([7, 8, 9, 255]),
          object: {
            text,
            objectLayer: true,
            originalRaster: {
              pixels: source,
              width: 2,
              height: 1,
              bounds: { x: 0, y: 0, w: 2, h: 1 },
              matrix: [1, 0, 0, 1, -5, 0],
            },
          },
        },
      ],
    });
    source.fill(0);
    expect(await complete).toBe(true);
    await vi.waitFor(() => expect(f.view().layers[0]!.object?.text).toEqual(text));
    expect(Array.from(f.pixels().slice(0, 4))).toEqual([7, 8, 9, 255]);
    expect(Array.from(f.view().layers[0]!.originalPixels!)).toEqual([10, 20, 30, 255, 40, 50, 60, 255]);
    expect(f.stageAsset).toHaveBeenCalledTimes(2);
    expect(f.drafts()).toBe(0);
    expect(f.errors).not.toHaveBeenCalled();
  });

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

  it.each(['locked', 'hidden', 'deleted'] as const)(
    'cancels a held provisional stroke when its active layer becomes %s remotely',
    async (change) => {
      const doc = v2Document();
      v2AddLayer(doc, v2LayerValue({ id: 'b'.repeat(32), order: 1 }));
      const f = fixture({ doc });
      await f.mount();
      const peer = v2PeerDocument(doc);
      f.busy(true);
      f.pixels()[0] = 99;
      entry(peer).set(change === 'hidden' ? 'visible' : change, change !== 'hidden');
      Y.applyUpdate(doc, Y.encodeStateAsUpdate(peer));
      expect(f.cancelGesture).toHaveBeenCalledTimes(1);
      await vi.waitFor(() => expect(f.commands().access('brush').allowed).toBe(true));
      if (change === 'deleted') expect(f.view().layers.map((layer) => layer.id)).toEqual(['b'.repeat(32)]);
      else expect(f.pixels()[0]).toBe(0);
      expect(v2Operations(doc).length).toBe(0);
      peer.destroy();
    },
  );

  it('defers peer metadata during a held preview and applies the canonical value after cancellation', async () => {
    const f = fixture();
    await f.mount();
    const peer = v2PeerDocument(f.doc);
    f.busy(true);
    f.pixels()[0] = 99;
    entry(peer).set('opacity', 0.3);
    Y.applyUpdate(f.doc, Y.encodeStateAsUpdate(peer));
    expect(f.view().layers[0]!.opacity).toBe(1);
    expect(f.pixels()[0]).toBe(99);
    f.cancelGesture();
    expect(f.view().layers[0]!.opacity).toBe(0.3);
    expect(f.pixels()[0]).toBe(0);
    expect(getEditorStatus(f.target).getSnapshot()?.pendingOperations).toBe(0);
    peer.destroy();
  });

  it('fails closed for viewers and revoked roles at tool, layer, document and raw commit boundaries', async () => {
    const f = fixture({ role: 'viewer' });
    await f.mount();
    expect(f.commands().access('brush').allowed).toBe(false);
    expect(f.commands().access('hand').allowed).toBe(true);
    expect(() => f.commands().layers!.update(v2Layer, { opacity: 0.5 })).toThrow();
    expect(() => f.commands().document!.begin('add')).toThrow();
    f.paint(0, [250, 0, 0, 255]);
    await vi.waitFor(() => expect(f.pixels()[0]).toBe(0));
    expect(v2Operations(f.doc).length).toBe(0);
    expect(f.stageAsset).not.toHaveBeenCalled();
    expect(f.connection.getSnapshot().status).toBe('blocked');
    const revoked = fixture();
    await revoked.mount();
    revoked.revoke();
    expect(() => revoked.commands().access('brush')).not.toThrow();
    expect(revoked.commands().canUndo()).toBe(false);
    expect(revoked.commands().document!.access('result').allowed).toBe(false);
  });
});
