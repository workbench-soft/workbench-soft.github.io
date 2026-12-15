import { describe, expect, it } from 'vitest';
import { editFingerprint, parseEditEnvelope } from '../src/shared/machine-edit-envelope.ts';
import { partBudget } from '../src/shared/machine-levels.ts';
import {
  HISTORY_ACTOR,
  HISTORY_PEER,
  historyEnvelope,
  historyHooks,
  historyRestart,
  historyRoom,
} from './machine-history-fixture.ts';
import { MachineRoomSession } from './machine-room-session.ts';
import { RoomQueue } from './machine-room-queue.ts';

function placement(session: MachineRoomSession, id: string, x = 100) {
  return {
    ...historyEnvelope(session, { t: 'put', part: { id, kind: 'ball', x, y: 100, a: 0 } }),
    allowConcurrentPlacement: true as const,
  };
}

describe('Kinetic free co-op concurrent placement', () => {
  it('accepts two distinct placements from one snapshot and replays the later receipt after restart', async () => {
    const { session, storage } = await historyRoom();
    const queue = new RoomQueue();
    const a = placement(session, 'concurrent-a');
    const b = placement(session, 'concurrent-b', 180);
    const strict = { ...placement(session, 'strict-c'), allowConcurrentPlacement: undefined };
    const results = await Promise.all([
      queue.run(() => session.versionedEdit(a, HISTORY_ACTOR)),
      queue.run(() => session.versionedEdit(b, HISTORY_PEER)),
      queue.run(() => session.versionedEdit(strict, HISTORY_ACTOR)),
    ]);
    expect(results).toMatchObject([
      { t: 'edit-ack', rev: a.expectedRev + 1 },
      { t: 'edit-ack', rev: a.expectedRev + 2 },
      { t: 'edit-reject', reason: 'conflict', rev: a.expectedRev + 2 },
    ]);
    const recovered = await historyRestart(storage);
    expect(recovered.record.design).toEqual(session.record.design);
    expect(recovered.record.design.parts.slice(-2).map(({ id }) => id)).toEqual(['concurrent-a', 'concurrent-b']);
    const writes = storage.writes;
    expect(await recovered.versionedEdit(b, HISTORY_PEER)).toEqual(results[1]);
    expect(storage.writes).toBe(writes);
  });

  it('uses the current inventory and IDs for every placement', async () => {
    const { session } = await historyRoom();
    await session.transport({ t: 'level', level: 0 }, historyHooks);
    for (let i = 1; i < partBudget(0); i++) {
      expect(
        await session.versionedEdit(placement(session, 'filled-' + i, -1000 + i * 80), HISTORY_ACTOR),
      ).toMatchObject({
        t: 'edit-ack',
      });
    }
    const lastX = -1000 + partBudget(0) * 80;
    const last = placement(session, 'last-slot', lastX);
    const other = placement(session, 'too-many', lastX + 80);
    const duplicate = placement(session, 'last-slot', lastX);
    expect(await session.versionedEdit(last, HISTORY_ACTOR)).toMatchObject({ t: 'edit-ack' });
    expect(await session.versionedEdit(duplicate, HISTORY_PEER)).toMatchObject({ reason: 'conflict' });
    expect(await session.versionedEdit(other, HISTORY_PEER)).toMatchObject({ reason: 'conflict' });
    expect(session.record.rev).toBe(last.expectedRev + 1);
  });

  it('rejects replay across a mission replacement, including after recovery or later edits', async () => {
    const { session, storage } = await historyRoom();
    const stale = placement(session, 'stale-a');
    await session.transport({ t: 'level', level: 0 }, historyHooks);
    expect(await session.versionedEdit(placement(session, 'current-b'), HISTORY_ACTOR)).toMatchObject({
      t: 'edit-ack',
    });
    const recovered = await historyRestart(storage);
    expect(await recovered.versionedEdit(stale, HISTORY_PEER)).toMatchObject({ reason: 'conflict' });
    expect(recovered.record.design.parts.some(({ id }) => id === 'stale-a')).toBe(false);
  });

  it('parses and fingerprints opt-in for placements only', async () => {
    const { session } = await historyRoom();
    const optional = placement(session, 'placement-a');
    const strict = { ...optional, allowConcurrentPlacement: undefined };
    expect(parseEditEnvelope(optional)).toEqual(optional);
    expect(parseEditEnvelope({ ...optional, allowConcurrentPlacement: false })).toBeUndefined();
    expect(parseEditEnvelope({ ...optional, edit: { t: 'delete', id: 'placement-a' } })).toBeUndefined();
    expect(await editFingerprint(optional)).not.toBe(await editFingerprint(strict));
  });
});
