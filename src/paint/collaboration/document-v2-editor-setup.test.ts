import { afterEach, describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import { v2EditorFixture } from './document-v2-editor-fixture';
import type { DocumentV2Edit } from './document-v2-editor-types';
import { v2Document, v2Layer, v2Operations } from './document-v2-fixture';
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
});
