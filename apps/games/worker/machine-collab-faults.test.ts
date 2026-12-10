import { describe, expect, it } from 'vitest';
import { historyEnvelope, historyRestart, historyRoom } from './machine-history-fixture.ts';
import { actors, move } from './machine-collab-fixture.ts';
import { policyRoom, transportCommand } from './machine-room-policy-fixture.ts';
import { RoomQueue } from './machine-room-queue.ts';

describe('Kinetic N02 conflict safety and PRG05 fault injection', () => {
  it('lets one of two concurrent edits of the same part win and never resurrects a deleted part', async () => {
    const { session } = await historyRoom();
    const [a, b] = actors(2);
    const first = move(session, 'part-2', 300),
      second = move(session, 'part-2', 50);
    expect(await session.versionedEdit(first, a!)).toMatchObject({ t: 'edit-ack' });
    expect(await session.versionedEdit(second, b!)).toMatchObject({ t: 'edit-reject', reason: 'conflict' });
    const late = move(session, 'part-2', 75);
    expect(await session.versionedEdit(historyEnvelope(session, { t: 'delete', id: 'part-2' }), a!)).toMatchObject({
      t: 'edit-ack',
    });
    expect(await session.versionedEdit(late, b!)).toMatchObject({ t: 'edit-reject' });
    expect(session.record.design.parts.some((part) => part.id === 'part-2')).toBe(false);
  });

  it('exposes no revision when the commit fails and applies the retry once', async () => {
    const { session, storage } = await historyRoom();
    const actor = crypto.randomUUID();
    const envelope = move(session, 'part-1', 222);
    const before = structuredClone(session.record);
    storage.fail = true;
    await expect(session.versionedEdit(envelope, actor)).rejects.toThrow('Storage unavailable');
    expect(session.record).toEqual(before);
    expect((await historyRestart(storage)).record).toEqual(before);
    storage.fail = false;
    const ack = await session.versionedEdit(envelope, actor);
    expect(ack).toMatchObject({ t: 'edit-ack', rev: before.rev + 1 });
    expect(await session.versionedEdit(envelope, actor)).toEqual(ack);
    expect(session.record.rev).toBe(before.rev + 1);
  });

  it('settles simultaneous mission changes from one snapshot to one winner', async () => {
    const { session, owner, editor, send, last } = await policyRoom();
    const a = transportCommand(session, { t: 'level', level: 0 }),
      b = transportCommand(session, { t: 'level', level: 1 });
    const queue = new RoomQueue();
    await Promise.all([queue.run(() => send(owner, a)), queue.run(() => send(editor, b))]);
    expect(last(owner)).toMatchObject({ t: 'run-ack', rev: a.expectedRev + 1 });
    expect(last(editor)).toMatchObject({ t: 'run-reject', reason: 'conflict' });
    expect(session.record.level).toBe(0);
    await send(owner, a);
    expect(last(owner)).toMatchObject({ t: 'run-ack', rev: a.expectedRev + 1 });
  });
});
