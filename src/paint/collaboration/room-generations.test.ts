import * as Y from 'yjs';
import { describe, expect, it, vi } from 'vitest';
import { listRoomGenerations } from './room-generations';
import { recoverServerGeneration } from './room-load-generation';
import { roomV2Fixture, roomV2Pixels } from './room-project-v2-fixture';
import { initialRoomDocumentV2 } from './room-project-document-v2';
import { readDocumentV2 } from './document-v2-read';
import { encodeRoomBytes } from './room-bytes';
import type { StoredRoom } from './room-storage-types';

async function fixture() {
  const f = await roomV2Fixture();
  const historical = readDocumentV2(f.doc);
  const record: StoredRoom = {
    ...f.prepared.record,
    epoch: 2,
    revision: 5,
    document: initialRoomDocumentV2(historical.header, historical.layers, 2),
    confirmed: undefined,
    pending: [{ id: crypto.randomUUID(), epoch: 2, update: new Uint8Array([0, 0]) }],
  };
  await f.storage.save(record);
  const listing = {
    v: 1,
    epoch: 2,
    revision: 5,
    retained: [
      { epoch: 1, revision: 4, expiresAt: Date.now() + 60_000, reason: 'checkpoint', width: 2, height: 2, layers: 1 },
    ],
  };
  const state = {
    v: 1,
    type: 'state',
    room: record.room,
    name: record.name,
    member: record.member,
    revision: 4,
    documentVersion: 2,
    epoch: 1,
    update: encodeRoomBytes(Y.encodeStateAsUpdate(f.doc)),
    durable: true,
    participants: [],
  };
  const room = vi.fn(async (_credential: unknown, suffix: string) => {
    if (suffix === '/generations') return structuredClone(listing);
    if (suffix === '/generations/1') return structuredClone(state);
    throw new Error('Unexpected generation route');
  });
  return {
    ...f,
    record,
    listing,
    state,
    api: { ...f.api, room },
    close() {
      f.prepared.dispose();
      f.doc.destroy();
    },
  };
}

describe('retained server generation validation', () => {
  it('accepts only current v2 authority and strictly bounded retained metadata', async () => {
    const f = await fixture();
    await expect(listRoomGenerations(f)).resolves.toEqual(f.listing);
    const original = structuredClone(f.listing);
    const mutations = [
      () => {
        (f.listing as any).token = f.record.token;
      },
      () => {
        f.listing.retained.push({ ...f.listing.retained[0] });
      },
      () => {
        f.listing.retained[0].epoch = 2;
      },
      () => {
        f.listing.retained[0].revision = 5;
      },
      () => {
        f.listing.retained[0].expiresAt = Date.now() - 1;
      },
      () => {
        f.listing.retained[0].reason = 'unknown';
      },
      () => {
        f.listing.retained[0].width = 8193;
      },
      () => {
        f.listing.retained[0].layers = 33;
      },
      () => {
        (f.listing.retained[0] as any).update = 'unrequested';
      },
    ];
    for (const mutate of mutations) {
      Object.keys(f.listing).forEach((key) => delete (f.listing as any)[key]);
      Object.assign(f.listing, structuredClone(original));
      mutate();
      await expect(listRoomGenerations(f)).rejects.toThrow();
    }
    f.close();
  });

  it('reports a changed current epoch without selecting an old copy or replaying local updates', async () => {
    const f = await fixture();
    f.listing.epoch = 3;
    f.listing.revision = 6;
    const original = structuredClone(f.record);
    await expect(recoverServerGeneration({ ...f, epoch: 1 })).rejects.toMatchObject({
      code: 'generation',
      latestEpoch: 3,
    });
    expect(f.api.room).toHaveBeenCalledTimes(1);
    expect(f.records.get(f.record.id)).toEqual(original);
    expect(f.storage.remove).not.toHaveBeenCalled();
    f.close();
  });

  it('refuses another service origin and v1 records before requesting retained metadata', async () => {
    const f = await fixture();
    await expect(
      listRoomGenerations({ ...f, record: { ...f.record, origin: 'https://attacker.example' } }),
    ).rejects.toMatchObject({ code: 'access' });
    await expect(listRoomGenerations({ ...f, record: { ...f.record, documentVersion: 1 } })).rejects.toMatchObject({
      code: 'access',
    });
    expect(f.api.room).not.toHaveBeenCalled();
    f.close();
  });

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

  it('rejects unavailable epochs without fetching or saving a new snapshot', async () => {
    const f = await fixture();
    const saves = vi.mocked(f.storage.save).mock.calls.length;
    await expect(recoverServerGeneration({ ...f, epoch: 2 })).rejects.toMatchObject({ code: 'operation' });
    expect(f.api.room.mock.calls.map((call) => call[1])).toEqual(['/generations']);
    expect(f.storage.save).toHaveBeenCalledTimes(saves);
    f.close();
  });
});
