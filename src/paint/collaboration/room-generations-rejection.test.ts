import * as Y from 'yjs';
import { describe, expect, it, vi } from 'vitest';
import { readDocumentV2 } from './document-v2-read';
import { initialRoomDocumentV2 } from './room-project-document-v2';
import { encodeRoomBytes } from './room-bytes';
import { retainedGenerationFixture as fixture } from './room-generations-fixture';
import { recoverServerGeneration } from './room-load-generation';

describe('retained generation rejection and cleanup', () => {
  it.each(['member', 'epoch', 'revision', 'document-epoch', 'dimensions', 'layers', 'extra-root'])(
    'rejects a retained snapshot with inconsistent %s and removes only the failed new cache',
    async (fault) => {
      const f = await fixture();
      const original = structuredClone(f.record);
      if (fault === 'member') f.state.member = { ...f.state.member!, id: crypto.randomUUID() };
      if (fault === 'epoch') f.state.epoch = 2;
      if (fault === 'revision') f.state.revision = 3;
      if (fault === 'dimensions') f.listing.retained[0].width = 3;
      if (fault === 'layers') f.listing.retained[0].layers = 2;
      if (fault === 'document-epoch') {
        const old = readDocumentV2(f.doc);
        f.state.update = encodeRoomBytes(initialRoomDocumentV2(old.header, old.layers, 2));
      }
      if (fault === 'extra-root') {
        f.doc.getMap('unexpected').set('token', 'untrusted');
        f.state.update = encodeRoomBytes(Y.encodeStateAsUpdate(f.doc));
      }
      await expect(recoverServerGeneration({ ...f, epoch: 1 })).rejects.toThrow();
      expect(f.storage.remove).toHaveBeenCalledOnce();
      expect(vi.mocked(f.storage.remove).mock.calls[0][0]).not.toBe(original.id);
      expect([...f.records.values()]).toEqual([original]);
      expect([...f.assets.values()].every((asset) => asset.roomId === original.id)).toBe(true);
      f.close();
    },
  );

  it.each(['asset-integrity', 'asset-storage', 'record-storage'])(
    'removes a partially prepared recovery cache after %s failure',
    async (fault) => {
      const f = await fixture();
      const original = structuredClone(f.record);
      if (fault === 'asset-integrity') f.flags.corruptAsset = true;
      if (fault === 'asset-storage') f.failAsset(true);
      if (fault === 'record-storage') f.failSave(true);
      await expect(recoverServerGeneration({ ...f, epoch: 1 })).rejects.toThrow();
      expect(f.storage.remove).toHaveBeenCalledOnce();
      expect([...f.records.values()]).toEqual([original]);
      expect([...f.assets.values()].every((asset) => asset.roomId === original.id)).toBe(true);
      f.close();
    },
  );
});
