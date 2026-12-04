import { afterEach, describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { v2EditorFixture } from './document-v2-editor-fixture';
import type { DocumentV2Edit } from './document-v2-editor-types';
import { v2Layer, v2Operations, v2PeerDocument } from './document-v2-fixture';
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
