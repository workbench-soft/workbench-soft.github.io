import * as Y from 'yjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { v2EditorFixture } from './document-v2-editor-fixture';
import { v2AddLayer, v2Document, v2Layer, v2LayerValue, v2Operations, v2PeerDocument } from './document-v2-fixture';
import { documentV2Roots } from './document-v2-types';
import { deferred } from './room-session-fixture';
import { readDocumentV2 } from './document-v2-read';
import { replayDocumentV2 } from './document-v2-replay';
import type { DocumentV2Edit } from './document-v2-editor-types';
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
const observers = (doc: Y.Doc) => doc._observers.get('afterTransaction')?.size ?? 0;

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

  it('releases a cancelled reservation and immediately flushes queued peer metadata', async () => {
    const f = fixture();
    await f.mount();
    const peer = v2PeerDocument(f.doc),
      ticket = f.commands().document!.begin('result');
    entry(peer).set('opacity', 0.25);
    Y.applyUpdate(f.doc, Y.encodeStateAsUpdate(peer));
    expect(f.view().layers[0]!.opacity).toBe(1);
    expect(f.drafts()).toBe(1);
    f.commands().document!.cancel(ticket);
    expect(f.view().layers[0]!.opacity).toBe(0.25);
    expect(f.drafts()).toBe(0);
    expect(f.commands().access('brush').allowed).toBe(true);
    expect(v2Operations(f.doc).length).toBe(0);
    peer.destroy();
  });

  it('drains an already-completed result before detaching and leaves the caller-owned Y.Doc intact', async () => {
    const gate = deferred(),
      started = deferred();
    const f = fixture({
      capability: {
        stageAsset: async (input) => {
          started.resolve();
          await gate.promise;
          return f.stageAsset(input);
        },
      },
    });
    await f.mount();
    const committing = f.commands().document!.commit(f.commands().document!.begin('result'), edit());
    await started.promise;
    const disposing = f.connection.dispose();
    expect(f.detach).not.toHaveBeenCalled();
    gate.resolve();
    expect(await committing).toBe(true);
    await disposing;
    expect(f.detach).toHaveBeenCalledTimes(1);
    expect(v2Operations(f.doc).length).toBe(1);
    expect(f.doc.isDestroyed).toBe(false);
    expect(observers(f.doc)).toBe(0);
  });

  it('never attaches after preparation cancellation and removes malformed-setup observers', async () => {
    const gate = deferred(),
      started = deferred();
    const cancelled = fixture({
      capability: {
        ensureAssets: async () => {
          started.resolve();
          await gate.promise;
        },
      },
    });
    const ready = cancelled.mount();
    await started.promise;
    await cancelled.connection.dispose();
    expect(await ready).toBe(false);
    gate.resolve();
    await vi.waitFor(() => expect(observers(cancelled.doc)).toBe(0));
    expect(cancelled.attach).not.toHaveBeenCalled();
    const malformed = v2Document();
    entry(malformed).delete('object');
    const invalid = fixture({ doc: malformed });
    expect(await invalid.mount()).toBe(false);
    expect(invalid.attach).not.toHaveBeenCalled();
    expect(observers(invalid.doc)).toBe(0);
  });

  it('ignores a late immutable projection after the connection has detached', async () => {
    const f = fixture();
    await f.mount();
    const digest = await f.stageAsset({ kind: 'rgba', width: 1, height: 1, bytes: new Uint8Array([5, 6, 7, 255]) });
    const gate = deferred(),
      started = deferred();
    f.readAsset.mockImplementationOnce(async (id) => {
      started.resolve();
      await gate.promise;
      return new Uint8Array(f.assets.get(id)!);
    });
    const peer = v2PeerDocument(f.doc);
    v2Operations(peer).push([
      {
        id: crypto.randomUUID(),
        author: '00000000-0000-4000-8000-000000000002',
        epoch: 1,
        layerId: v2Layer,
        kind: 'result',
        asset: digest,
        rect: { x: 0, y: 0, w: 1, h: 1 },
        mask: null,
        object: null,
        basedOnRevision: 1,
      },
    ]);
    Y.applyUpdate(f.doc, Y.encodeStateAsUpdate(peer));
    await started.promise;
    await f.connection.dispose();
    gate.resolve();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(f.replaceDocument).not.toHaveBeenCalled();
    expect(f.detach).toHaveBeenCalledTimes(1);
    expect(f.errors).not.toHaveBeenCalled();
    peer.destroy();
  });

  it('rolls back a partially attached lease if the engine lacks atomic projection support', async () => {
    const f = fixture();
    const attach = f.attach.getMockImplementation()!;
    f.attach.mockImplementation((document, commands) => {
      const lease = attach(document, commands);
      delete lease.replaceDocument;
      return lease;
    });
    expect(await f.mount()).toBe(false);
    expect(f.detach).toHaveBeenCalledTimes(1);
    expect(observers(f.doc)).toBe(0);
    expect(f.doc.isDestroyed).toBe(false);
  });

  it('releases an unserializable result reservation and reports staging failure without a shared mutation', async () => {
    const f = fixture();
    await f.mount();
    const invalid = { ...edit(), unexpected: () => {} } as DocumentV2Edit;
    await expect(f.commands().document!.commit(f.commands().document!.begin('result'), invalid)).rejects.toThrow();
    expect(f.drafts()).toBe(0);
    expect(f.stageAsset).not.toHaveBeenCalled();
    expect(v2Operations(f.doc).length).toBe(0);
    expect(f.connection.getSnapshot().status).toBe('blocked');
    expect(f.errors).toHaveBeenCalledTimes(1);
  });

  it('drains every owned resource even if restoring the suspended local editor throws', async () => {
    const f = fixture();
    await f.mount();
    f.detach.mockImplementation(() => {
      throw new Error('Restore failed');
    });
    await expect(f.connection.dispose()).rejects.toThrow('Restore failed');
    expect(observers(f.doc)).toBe(0);
    expect(f.doc.isDestroyed).toBe(false);
    peers.splice(peers.indexOf(f), 1);
    await f.dispose().catch(() => {});
  });
});
