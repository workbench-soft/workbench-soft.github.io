import { expect, it, vi } from 'vitest';
import { openRoomV3Session } from './room-v3-session';
import { openRoomV3Journal } from './room-v3-journal';
import { v3CheckpointServiceFixture } from './room-v3-checkpoint-service-fixture';
import { createRoomV3Api } from './room-v3-api';
import { openV3MembershipStorage } from './room-v3-membership-storage';
import { resumeV3Membership } from './room-v3-membership-resume';
import { recoverV3Projection } from './room-v3-recovery';
import { v2Layer, v2Id } from './document-v2-fixture';
import type { V3Membership } from './room-v3-membership-types';

it('recovers an exact lost checkpoint receipt, adopts the next epoch and clears only obsolete history', async () => {
  const f = await v3CheckpointServiceFixture();
  const identity = { origin: f.options.origin!, room: f.options.credential.room, memberId: f.options.memberId };
  const journal = await openRoomV3Journal(identity, f.options.journalName);
  const storage = await openV3MembershipStorage(f.options.journalName + ':memberships');
  let session = await openRoomV3Session(f.options);
  const pixels = () => vi.mocked(f.options.publish).mock.calls.at(-1)![0].raster.layers[0]!.pixels.slice(0, 4);
  try {
    await session.connect();
    await session.raster({
      epoch: 1, revision: 1, layerId: v2Layer,
      patch: { pixelCount: 8, runs: [{ start: 0, rgba: Uint8Array.of(20, 21, 22, 255) }] },
    });
    await session.edit({ epoch: 1, revision: 2, target: { kind: 'layer', layerId: v2Layer }, correction: f.local });
    const original = await journal.cachedCheckpoint(1);
    const history = await journal.histories();
    expect(history.raster).toBeDefined();
    expect(history.correction).toBeDefined();
    const record: V3Membership = {
      ...f.options.credential, id: v2Id(81), origin: identity.origin, name: 'Shared artwork',
      identity: { name: 'Painter', color: '#3260cc' }, member: f.owner, epoch: 1, revision: 3,
      initialized: true, updatedAt: Date.now(),
    };
    await storage.save(record);
    f.loseResponse();
    await expect(session.checkpoint()).rejects.toMatchObject({ code: 'network' });
    const pending = (await journal.readGeneration())!;
    expect(pending.draft.request).toEqual(JSON.parse(f.requests[0]!));
    expect(pending.receipt).toBeUndefined();
    expect(session.status()).toMatchObject({ phase: 'offline', pending: true, canUndo: false });
    expect(await journal.cachedCheckpoint(1)).toEqual(original);
    expect(await journal.histories()).toEqual(history);
    expect(pixels()).toEqual(Uint8ClampedArray.of(20, 21, 22, 255));
    const uploads = [...f.uploads];
    await session.close();
    const next = await resumeV3Membership({
      api: createRoomV3Api(f.options), storage, assertActive: () => {}, claim: async () => {},
    }, record.id);
    expect(next).toMatchObject({ epoch: 2, revision: 4 });
    expect(await storage.get(record.id)).toEqual(record);
    session = await openRoomV3Session({ ...f.options, epoch: next.epoch, minimumRevision: next.revision });
    await session.connect();
    expect(f.requests).toEqual([f.requests[0], f.requests[0]]);
    expect(f.uploads).toEqual(uploads);
    expect(await journal.readGeneration()).toBeUndefined();
    expect(await journal.histories()).toEqual({ correction: undefined, raster: undefined });
    expect((await journal.latestCheckpoint())?.epoch).toBe(2);
    expect(session.status()).toMatchObject({ phase: 'ready', revision: 4, pending: false, canUndo: false });
    const projection = vi.mocked(f.options.publish).mock.calls.at(-1)![0];
    expect(projection.snapshot.raster.operations).toHaveLength(0);
    expect(projection.document.layers[0]!.colorCorrection).toEqual(f.local);
    expect(pixels()).toEqual(Uint8ClampedArray.of(20, 21, 22, 255));
    const recovered = await recoverV3Projection(record, storage, f.options, new AbortController().signal);
    expect(recovered.projection.snapshot.raster.epoch).toBe(2);
    expect(recovered.projection.document.layers[0]!.colorCorrection).toEqual(f.local);
    expect(await session.raster({
      epoch: 2, revision: 4, layerId: v2Layer,
      patch: { pixelCount: 8, runs: [{ start: 0, rgba: Uint8Array.of(30, 31, 32, 255) }] },
    })).toBe(true);
    expect(session.status().canUndo).toBe(true);
    expect(await session.undo()).toBe(true);
    expect(pixels()).toEqual(Uint8ClampedArray.of(20, 21, 22, 255));
  } finally {
    await session.close();
    storage.close();
    journal.close();
    f.close();
  }
});
