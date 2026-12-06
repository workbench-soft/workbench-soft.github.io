import * as Y from 'yjs';
import { describe, expect, it, vi } from 'vitest';
import { loadCurrentSharedRoom, loadSharedRoom, recoverSharedRoom } from './room-project';
import { readDocumentV2 } from './document-v2-read';
import { initialRoomDocumentV2 } from './room-project-document-v2';
import { encodeRoomBytes } from './room-bytes';
import { roomV2Fixture, roomV2Patch, roomV2Pixels, roomV2Update } from './room-project-v2-fixture';

describe('explicit current-generation reopening', () => {
  it('preserves stale pending artwork and starts a separate freshly authorized record with an empty queue', async () => {
    const f = await roomV2Fixture();
    const update = roomV2Update(f.prepared.doc, roomV2Patch(f.prepared));
    const record = {
      ...f.prepared.record,
      document: Y.encodeStateAsUpdate(f.prepared.doc),
      pending: [{ id: crypto.randomUUID(), epoch: 1, update }],
    };
    await f.storage.save(record);
    const baseline = readDocumentV2(f.doc);
    const fresh = initialRoomDocumentV2(baseline.header, baseline.layers, 2);
    f.changeState((state) => ({ ...state, epoch: 2, revision: 2, update: encodeRoomBytes(fresh) }));
    await expect(loadSharedRoom({ ...f, record })).rejects.toMatchObject({ code: 'generation' });
    const retained = f.records.get(record.id)!;
    expect(retained).toMatchObject({
      rejected: 'commit',
      latestEpoch: 2,
      document: record.document,
      pending: record.pending,
      confirmed: record.confirmed,
    });
    const before = f.requests.length;
    await expect(loadSharedRoom({ ...f, record: retained })).rejects.toMatchObject({ code: 'generation' });
    const recovery = await recoverSharedRoom({ storage: f.storage, record: retained });
    expect((await roomV2Pixels(recovery)).layers[0].pixels.slice(0, 4)).toEqual(
      new Uint8ClampedArray([255, 0, 0, 255]),
    );
    expect(f.requests).toHaveLength(before);
    const onRecord = vi.fn(async (candidate) => {
      expect(candidate.id).not.toBe(record.id);
      expect(f.records.has(candidate.id)).toBe(false);
    });
    const current = await loadCurrentSharedRoom({ ...f, record: retained, onRecord });
    expect(onRecord).toHaveBeenCalledOnce();
    expect(current.record.id).not.toBe(record.id);
    expect(current.record).toMatchObject({ epoch: 2, revision: 2, pending: [], token: record.token });
    expect(current.record.rejected).toBeUndefined();
    expect(current.record.latestEpoch).toBeUndefined();
    expect((await roomV2Pixels(current)).layers[0].pixels).toEqual(f.source.layers[0].pixels);
    expect(f.records.get(record.id)).toEqual(retained);
    expect(f.requests.slice(before).every((request) => request.method === 'GET')).toBe(true);
    current.dispose();
    recovery.dispose();
    f.prepared.dispose();
    f.doc.destroy();
  });
  it('refuses to reinterpret an ordinary rejected queue as a fresh-generation resume', async () => {
    const f = await roomV2Fixture();
    const record = { ...f.prepared.record, rejected: 'commit' as const };
    await f.storage.save(record);
    const before = f.requests.length;
    await expect(loadCurrentSharedRoom({ ...f, record })).rejects.toMatchObject({ code: 'operation' });
    expect(f.requests).toHaveLength(before);
    expect(f.records.get(record.id)).toEqual(record);
    f.prepared.dispose();
    f.doc.destroy();
  });
});
