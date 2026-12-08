import { expect, it, vi } from 'vitest';
import { openRoomV3Session } from './room-v3-session';
import { openRoomV3Journal } from './room-v3-journal';
import { admitV3Checkpoint } from './room-v3-checkpoint-draft';
import { v3RestoreServiceFixture } from './room-v3-restore-service-fixture';

const selection = { epoch: 1, revision: 3, currentEpoch: 2, currentRevision: 4 };

it('restores verified historical pixels and recipes through a lost receipt and an exact epoch handoff', async () => {
  const f = await v3RestoreServiceFixture();
  const identity = { origin: f.options.origin!, room: f.options.credential.room, memberId: f.options.memberId };
  const journal = await openRoomV3Journal(identity, f.options.journalName);
  let session = await openRoomV3Session(f.options);
  try {
    await session.connect();
    expect(await session.listGenerations()).toEqual(f.listing);
    const before = await journal.latestCheckpoint();
    await expect(session.restoreGeneration({ ...selection, currentRevision: 3 })).rejects.toMatchObject({
      code: 'changed',
    });
    await expect(session.restoreGeneration({ ...selection, revision: 2 })).rejects.toMatchObject({ code: 'changed' });
    expect(await journal.readGeneration()).toBeUndefined();
    expect(f.requests).toEqual([]);
    f.loseResponse();
    await expect(session.restoreGeneration(selection)).rejects.toMatchObject({ code: 'network' });
    const pending = (await journal.readGeneration())!;
    expect(pending.receipt).toBeUndefined();
    expect(pending.draft.retained).toEqual({ epoch: 1, revision: 3, update: f.retained.update });
    expect(pending.draft.base).toBe(before?.update);
    expect(pending.draft.request).toEqual(JSON.parse(f.requests[0]!));
    expect(pending.draft.request).toMatchObject({
      reason: 'restore',
      expectedEpoch: 2,
      expectedRevision: 4,
      retainPrevious: true,
    });
    expect(() =>
      admitV3Checkpoint({ ...pending.draft, retained: { ...pending.draft.retained, epoch: 2 } }, identity),
    ).toThrow();
    expect(await journal.latestCheckpoint()).toEqual(before);
    expect(session.status()).toMatchObject({ phase: 'offline', pending: true, canUndo: false });
    const uploaded = [...f.uploads];
    await session.close();
    session = await openRoomV3Session({ ...f.options, epoch: 3, minimumRevision: 5 });
    await session.connect();
    expect(f.requests).toEqual([f.requests[0], f.requests[0]]);
    expect(f.uploads).toEqual(uploaded);
    expect(await journal.readGeneration()).toBeUndefined();
    expect(session.status()).toMatchObject({ phase: 'ready', revision: 5, pending: false, canUndo: false });
    const projection = vi.mocked(f.options.publish).mock.calls.at(-1)![0];
    expect(projection.snapshot.raster.epoch).toBe(3);
    expect(projection.snapshot.raster.operations).toHaveLength(0);
    expect(projection.document.layers[0]!.colorCorrection).toEqual(f.local);
    expect(projection.raster.layers[0]!.pixels.slice(0, 4)).toEqual(Uint8ClampedArray.of(20, 21, 22, 255));
    expect((await journal.latestCheckpoint())?.epoch).toBe(3);
  } finally {
    await session.close();
    journal.close();
    f.close();
  }
});

it('admits a viewer to the retained listing but never submits a restore', async () => {
  const f = await v3RestoreServiceFixture('viewer');
  const session = await openRoomV3Session(f.options);
  try {
    await session.connect();
    expect(await session.listGenerations()).toEqual(f.listing);
    await expect(session.restoreGeneration(selection)).rejects.toMatchObject({ code: 'access' });
    expect(f.requests).toEqual([]);
    expect(f.uploads).toEqual([]);
  } finally {
    await session.close();
    f.close();
  }
});

it('rejects a retained snapshot whose dimensions disagree with the listing before staging', async () => {
  const f = await v3RestoreServiceFixture();
  const session = await openRoomV3Session(f.options);
  try {
    await session.connect();
    f.listing.retained[0]!.width = 3;
    await expect(session.restoreGeneration(selection)).rejects.toMatchObject({ code: 'operation' });
    expect(f.requests).toEqual([]);
    expect(f.uploads).toEqual([]);
  } finally {
    await session.close();
    f.close();
  }
});
