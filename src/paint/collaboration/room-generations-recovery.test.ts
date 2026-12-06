import { describe, expect, it, vi } from 'vitest';
import { readDocumentV2 } from './document-v2-read';
import { initialRoomDocumentV2 } from './room-project-document-v2';
import { roomV2Pixels } from './room-project-v2-fixture';
import type { StoredRoom } from './room-storage-types';
import { retainedGenerationFixture as fixture } from './room-generations-fixture';
import { recoverServerGeneration } from './room-load-generation';

describe('retained generation read-only recovery', () => {
  it('creates a verified read-only cache with separate assets, without changing or replaying the original', async () => {
    const f = await fixture();
    const current = readDocumentV2(f.prepared.doc);
    f.record.pendingGeneration = {
      id: crypto.randomUUID(),
      expectedEpoch: 2,
      expectedRevision: 5,
      reason: 'resize',
      document: initialRoomDocumentV2(current.header, current.layers, 3),
    };
    await f.storage.save(f.record);
    const original = structuredClone(f.record),
      before = f.requests.length;
    const onRecord = vi.fn(async (candidate: StoredRoom) => {
      expect(candidate).toMatchObject({
        epoch: 1,
        revision: 4,
        pending: [],
        active: false,
        rejected: 'commit',
        latestEpoch: 2,
      });
      expect(candidate.id).not.toBe(original.id);
      expect(f.records.has(candidate.id)).toBe(false);
    });
    const prepared = await recoverServerGeneration({ ...f, epoch: 1, onRecord });
    expect(onRecord).toHaveBeenCalledOnce();
    expect(prepared.record.id).not.toBe(original.id);
    expect(prepared.record).toMatchObject({ epoch: 1, revision: 4, pending: [], active: false, rejected: 'commit' });
    expect(prepared.record.confirmed).toBeUndefined();
    expect(prepared.record.initializationId).toBeUndefined();
    expect(prepared.record.joinInvite).toBeUndefined();
    expect(prepared.record.pendingGeneration).toBeUndefined();
    expect(prepared.state).toBeNull();
    expect(prepared.stageAsset).toBeUndefined();
    expect(prepared.uploadAssets).toBeUndefined();
    const rendered = await roomV2Pixels(prepared);
    expect(rendered.layers[0].pixels).toEqual(f.source.layers[0].pixels);
    expect(readDocumentV2(prepared.doc).layers[0].object?.text?.value).toBe('Editable');
    expect([...f.assets.values()].filter((asset) => asset.roomId === prepared.record.id)).toHaveLength(2);
    expect(f.records.get(original.id)).toEqual(original);
    expect(f.record).toEqual(original);
    expect(f.requests.slice(before).every((request) => request.method === 'GET')).toBe(true);
    expect(f.api.room.mock.calls.map((call) => call[1])).toEqual(['/generations', '/generations/1']);
    prepared.dispose();
    f.close();
  });
});
