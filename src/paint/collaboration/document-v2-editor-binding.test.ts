import { afterEach, describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import { v2EditorFixture } from './document-v2-editor-fixture';
import { v2Layer } from './document-v2-fixture';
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
});
