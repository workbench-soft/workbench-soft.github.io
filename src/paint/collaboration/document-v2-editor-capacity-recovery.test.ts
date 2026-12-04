import { afterEach, describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { v2EditorFixture } from './document-v2-editor-fixture';
import { v2AddLayer, v2Document, v2LayerValue, v2PeerDocument } from './document-v2-fixture';
import { readDocumentV2 } from './document-v2-read';
import { documentV2Roots } from './document-v2-types';
import { deferred } from './room-session-fixture';

const peers: ReturnType<typeof v2EditorFixture>[] = [];
afterEach(async () => {
  for (const peer of peers.splice(0)) await peer.dispose();
});
const fixture = (options: Parameters<typeof v2EditorFixture>[0] = {}) => {
  const value = v2EditorFixture(options);
  peers.push(value);
  return value;
};

describe('Version two staged editor lifecycle', () => {
  it('saves an independent imported layer when a peer wins the remaining layer-capacity slot', async () => {
    const gate = deferred(),
      started = deferred(),
      doc = v2Document();
    for (let index = 0; index < 30; index++)
      v2AddLayer(doc, v2LayerValue({ id: index.toString(16).padStart(32, '0'), order: index + 1 }));
    const f = fixture({
      doc,
      capability: {
        stageAsset: async (input) => {
          started.resolve();
          await gate.promise;
          return f.stageAsset(input);
        },
      },
    });
    await f.mount();
    const peer = v2PeerDocument(doc),
      pixels = new Uint8ClampedArray(32);
    pixels[0] = 99;
    const ticket = f.commands().document!.begin('add');
    const committing = f.commands().document!.commit(ticket, {
      add: [
        {
          id: 'b'.repeat(32),
          name: 'Imported',
          visible: true,
          locked: false,
          opacity: 1,
          blend: 'source-over',
          order: 31,
          pixels,
          object: null,
        },
      ],
    });
    await started.promise;
    v2AddLayer(peer, v2LayerValue({ id: 'c'.repeat(32), order: 31 }));
    Y.applyUpdate(doc, Y.encodeStateAsUpdate(peer));
    gate.resolve();
    expect(await committing).toBe(false);
    const recovered = new Y.Doc();
    Y.applyUpdate(recovered, f.preserveRejected.mock.calls[0]![0].document);
    expect(readDocumentV2(recovered).layers).toHaveLength(32);
    expect(recovered.getMap(documentV2Roots.layers).has('b'.repeat(32))).toBe(true);
    expect(doc.getMap(documentV2Roots.layers).has('b'.repeat(32))).toBe(false);
    expect(f.view().layers.find((layer) => layer.id === 'b'.repeat(32))!.pixels[0]).toBe(99);
    recovered.destroy();
    peer.destroy();
  });
});
