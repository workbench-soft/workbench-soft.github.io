import { afterEach, describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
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

describe('Actual v2 editor connection commands and projection', () => {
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
