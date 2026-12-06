import { describe, expect, it } from 'vitest';
import { MachineRoomSession } from '../../worker/machine-room-session.ts';
import { RoomQueue } from '../../worker/machine-room-queue.ts';
import { MEMBER_RECEIPTS_KEY } from '../../worker/machine-edit-receipts.ts';
import { TRANSLATE_ACTOR, translationRoom } from '../../worker/machine-translate-fixture.ts';

describe('Translation persistence and replay', () => {
  it('publishes no partial state or receipt while storage is pending and keeps all parts after a failed save', async () => {
    const { session, storage, envelope } = await translationRoom();
    const before = structuredClone(session.record);
    const live = structuredClone(session.sim.live);
    const pending = Promise.withResolvers<void>();
    const started = Promise.withResolvers<void>();
    storage.pending = pending.promise;
    storage.started = started.resolve;
    storage.fail = true;
    const commit = session.versionedEdit(envelope, TRANSLATE_ACTOR);
    await started.promise;
    expect(session.record).toEqual(before);
    expect(session.sim.live).toEqual(live);
    expect(storage.values.has(MEMBER_RECEIPTS_KEY)).toBe(false);
    pending.resolve();
    await expect(commit).rejects.toThrow('Storage unavailable');
    expect(session.record).toEqual(before);
    expect(session.sim.live).toEqual(live);
    expect(storage.values.has(MEMBER_RECEIPTS_KEY)).toBe(false);
    storage.fail = false;
    expect(await session.versionedEdit(envelope, TRANSLATE_ACTOR)).toMatchObject({
      t: 'edit-ack',
      rev: before.rev + 1,
    });
  });

  it('returns the original actor receipt after restart and rejects changed payloads under the same command ID', async () => {
    const { session, storage, envelope } = await translationRoom();
    const ack = await session.versionedEdit(envelope, TRANSLATE_ACTOR);
    const expected = structuredClone(session.record);
    const recovered = new MachineRoomSession(storage);
    await recovered.load();
    const writes = storage.writes;
    expect(await recovered.versionedEdit(envelope, TRANSLATE_ACTOR)).toEqual(ack);
    expect(
      await recovered.versionedEdit({ ...envelope, edit: { ...envelope.edit, dx: 11 } }, TRANSLATE_ACTOR),
    ).toMatchObject({ reason: 'id-reused' });
    expect(await recovered.versionedEdit(envelope, 'bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb')).toMatchObject({
      reason: 'conflict',
    });
    expect(recovered.record).toEqual(expected);
    expect(storage.writes).toBe(writes);
  });

  it('serializes competing group commands so exactly one wins without intermediate member commits', async () => {
    const { session, storage, envelope } = await translationRoom();
    const queue = new RoomQueue();
    const before = structuredClone(session.record);
    const writes = storage.writes;
    const other = {
      ...envelope,
      commandId: 'dddddddd-dddd-4ddd-dddd-dddddddddddd',
      edit: { ...envelope.edit, dy: 30 },
    };
    const results = await Promise.all([
      queue.run(() => session.versionedEdit(envelope, TRANSLATE_ACTOR)),
      queue.run(() => session.versionedEdit(other, 'bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb')),
    ]);
    expect(results[0]).toMatchObject({ t: 'edit-ack', rev: before.rev + 1 });
    expect(results[1]).toMatchObject({ t: 'edit-reject', reason: 'conflict', rev: before.rev + 1 });
    expect(storage.writes).toBe(writes + 1);
    expect(session.record.design.parts).toEqual(
      before.design.parts.map((part) => ({ ...part, x: part.x + 10, y: part.y - 5 })),
    );
  });
});
