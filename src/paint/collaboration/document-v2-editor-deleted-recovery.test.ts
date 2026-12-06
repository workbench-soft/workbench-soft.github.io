import { afterEach, describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { v2EditorFixture } from './document-v2-editor-fixture';
import type { DocumentV2Edit } from './document-v2-editor-types';
import { v2AddLayer, v2Document, v2Layer, v2LayerValue, v2PeerDocument } from './document-v2-fixture';
import { readDocumentV2 } from './document-v2-read';
import { replayDocumentV2 } from './document-v2-replay';
import { documentV2Roots } from './document-v2-types';
import { getEditorStatus } from './editor-status';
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
const entry = (doc: Y.Doc) => doc.getMap<Y.Map<unknown>>(documentV2Roots.layers).get(v2Layer)!;
const edit = (): DocumentV2Edit => ({
  results: [
    {
      layerId: v2Layer,
      region: { x: 0, y: 0, w: 1, h: 1 },
      pixels: new Uint8ClampedArray([7, 8, 9, 255]),
      object: null,
    },
  ],
});

describe('Version two staged editor lifecycle', () => {
  it('preserves a completed result in a recovered copy when its target was remotely deleted during staging', async () => {
    const gate = deferred(),
      started = deferred(),
      doc = v2Document();
    v2AddLayer(doc, v2LayerValue({ id: 'b'.repeat(32), order: 1 }));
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
      ticket = f.commands().document!.begin('result');
    f.pixels().set([7, 8, 9, 255], 0);
    const committing = f.commands().document!.commit(ticket, edit());
    await started.promise;
    entry(peer).set('deleted', true);
    Y.applyUpdate(doc, Y.encodeStateAsUpdate(peer));
    f.revision(2);
    expect(f.view().layers.some((layer) => layer.id === v2Layer)).toBe(true);
    expect(f.pixels()[0]).toBe(7);
    expect(f.replaceDocument).not.toHaveBeenCalled();
    gate.resolve();
    expect(await committing).toBe(false);
    expect(f.preserveRejected).toHaveBeenCalledTimes(1);
    const recovery = new Y.Doc();
    Y.applyUpdate(recovery, f.preserveRejected.mock.calls[0]![0].document);
    expect(entry(recovery).get('deleted')).toBe(false);
    expect(entry(doc).get('deleted')).toBe(true);
    const rendered = await replayDocumentV2(readDocumentV2(recovery), f.readAsset);
    expect(rendered.layers.find((layer) => layer.id === v2Layer)!.pixels[0]).toBe(7);
    expect(f.pixels()[0]).toBe(7);
    expect(f.commands().access('brush').allowed).toBe(false);
    expect(f.commands().access('hand').allowed).toBe(true);
    expect(f.drafts()).toBe(0);
    expect(getEditorStatus(f.target).getSnapshot()?.durable).toBe(false);
    recovery.destroy();
    peer.destroy();
  });
});
