import { describe, expect, it } from 'vitest';
import { restoreCommand, saveCommand, snapshotRoom } from './machine-room-snapshot-fixture.ts';
import { policyCommand } from './machine-room-policy-fixture.ts';
import { MEMBER_RECEIPTS_KEY, type EditReceipt } from './machine-edit-receipts.ts';
import { restoreSnapshot } from './machine-room-snapshot-restore.ts';
import { RESTORE_OP } from '../src/shared/machine-room-records.ts';
import { HISTORY_ACTOR } from './machine-history-fixture.ts';
import type { MachineRoomSession } from './machine-room-session.ts';

const move = (session: MachineRoomSession) => {
  const part = session.record.design.parts[0]!;
  return { t: 'edit', part: { ...part, x: 410 } };
};

async function savedRoom() {
  const room = await snapshotRoom();
  await room.send(room.owner, saveCommand('Before ramp'));
  await room.session.edit(move(room.session));
  room.sent.length = 0;
  return { ...room, id: room.snapshots.list()[0]!.id };
}

describe('Kinetic snapshot restore (N02)', () => {
  it('warns everyone, saves the replaced design, and commits a new revision with a receipt', async () => {
    const { session, storage, owner, editor, viewer, send, last, view, packets, id } = await savedRoom();
    const rev = session.record.rev;
    await send(owner, restoreCommand(session, id));
    expect(last(owner)).toMatchObject({ op: 'restore', ok: true, rev: rev + 1 });
    expect(session.record.rev).toBe(rev + 1);
    expect(session.record.design.parts[0]).toMatchObject({ x: 300 });
    const notices = packets('room-snapshot-notice');
    for (const ws of [owner, editor, viewer]) {
      expect(notices.filter((item) => item.ws === ws).map((item) => item.packet.phase)).toEqual([
        'restoring',
        'restored',
      ]);
    }
    expect(notices[0]!.packet).toMatchObject({ name: 'Before ramp', by: { who: 1, role: 'owner' } });
    const list = view().snapshots;
    expect(list.map((entry) => [entry.name, entry.auto ?? false])).toEqual([
      ['Before ramp', false],
      ['Before ramp', true],
    ]);
    const receipts = storage.values.get(MEMBER_RECEIPTS_KEY) as EditReceipt[];
    expect(receipts.at(-1)).toMatchObject({ op: RESTORE_OP, rev: rev + 1 });
    expect(view(owner).activity[0]).toMatchObject({ op: RESTORE_OP, self: true });
    const again = restoreCommand(session, id);
    await send(owner, again);
    await send(owner, again);
    expect(last(owner)).toMatchObject({ ok: true, rev: rev + 2 });
  });

  it('refuses a stale revision, a missing snapshot and a running machine without writing', async () => {
    const { session, storage, owner, send, last, id } = await savedRoom();
    const writes = storage.writes;
    await send(owner, restoreCommand(session, id, { expectedRev: session.record.rev - 1 }));
    expect(last(owner)).toMatchObject({ ok: false, reason: 'conflict' });
    await send(owner, restoreCommand(session, crypto.randomUUID()));
    expect(last(owner)).toMatchObject({ ok: false, reason: 'missing' });
    session.sim.running = true;
    await send(owner, restoreCommand(session, id));
    expect(last(owner)).toMatchObject({ ok: false, reason: 'running' });
    session.sim.running = false;
    expect(storage.writes).toBe(writes);
  });

  it('follows the reset rule and the mission rule for another mission', async () => {
    const { session, owner, editor, viewer, send, last, snapshots, id } = await savedRoom();
    await send(viewer, restoreCommand(session, id));
    expect(last(viewer)).toMatchObject({ ok: false, reason: 'forbidden' });
    await send(owner, policyCommand(session, { reset: 'owner' }));
    await send(editor, restoreCommand(session, id));
    expect(last(editor)).toMatchObject({ ok: false, reason: 'forbidden' });
    const other = await snapshots.save(session.storage, {
      name: 'Mission 1',
      at: 1,
      rev: 1,
      level: 0,
      design: session.record.design,
    });
    const access = { actorId: HISTORY_ACTOR, roster: undefined, mission: false };
    const command = restoreCommand(session, other.id) as Parameters<typeof restoreSnapshot>[3];
    const peers = { broadcast: () => {} };
    expect(await restoreSnapshot(session, snapshots, peers, command, access)).toMatchObject({ reason: 'forbidden' });
    const allowed = { ...access, mission: true };
    const result = await restoreSnapshot(session, snapshots, peers, command, allowed, async () => undefined);
    expect(result).toMatchObject({ ok: true });
    expect(session.record.level).toBe(0);
  });
});
