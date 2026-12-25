import { describe, expect, it } from 'vitest';
import { EDIT_COMMAND, EDIT_PROTOCOL } from '../src/shared/machine-edit-envelope.ts';
import { put, startedRoom } from './machine-mode-fixture.ts';
import { worldKey, type ModeWorld } from './machine-mode-store.ts';

const edit = (expectedRev: number, id: string) => ({
  t: EDIT_COMMAND,
  v: EDIT_PROTOCOL,
  commandId: crypto.randomUUID(),
  expectedRev,
  edit: put(id),
});
const resume = (pending: string[], snapshot?: boolean) => ({ t: 'resume', v: 1, lastRev: 0, pending, snapshot });

describe('PRG-S02/S09 receipts survive the game mode', () => {
  it('confirms a committed edit after the turn has passed and a restart', async () => {
    const room = await startedRoom('turns', 2);
    const [a, b] = room.clients;
    const command = edit(room.session.record.rev, 'mine');
    await room.send(a, command);
    const { rev } = room.session.record;
    const again = await room.restart();
    const back = again.join('owner', a.id);
    again.join('editor', b.id);
    await again.send(back, { t: 'mode-sync' });
    const writes = again.storage.writes;
    await again.send(back, resume([command.commandId]));
    expect(again.last(back, 'receipts')).toMatchObject({
      receipts: [{ commandId: command.commandId, rev, status: 'committed' }],
    });
    await again.send(back, command);
    expect(again.last(back, 'edit-ack')).toEqual({ t: 'edit-ack', commandId: command.commandId, rev });
    expect(again.last(back, 'edit-reject')).toBeUndefined();
    expect((await again.state()).turn).toMatchObject({ active: b.id, turnId: 2 });
    expect(again.storage.writes).toBe(writes);
  });

  it('still rejects a new, reused or foreign command out of turn', async () => {
    const room = await startedRoom('turns', 3);
    const [a, , c] = room.clients;
    const command = edit(room.session.record.rev, 'mine');
    await room.send(a, command);
    const design = structuredClone(room.session.record.design);
    const late = edit(room.session.record.rev, 'late');
    await room.send(a, late);
    expect(room.last(a, 'edit-reject')).toMatchObject({ commandId: late.commandId });
    await room.send(a, { ...command, edit: put('altered') });
    expect(room.last(a, 'edit-reject')).toMatchObject({ commandId: command.commandId });
    await room.send(c, command);
    expect(room.last(c, 'edit-reject')).toMatchObject({ commandId: command.commandId });
    expect(room.session.record.design).toEqual(design);
  });

  it.each(['turns', 'roles', 'competition'])('sends a %s viewer the snapshot they ask for', async (mode) => {
    const room = await startedRoom(mode, 2);
    const viewer = room.join('viewer');
    const targets: unknown[] = [];
    room.modes.sendState = (target) => void targets.push(target);
    await room.send(viewer, resume([], true));
    expect(targets).toEqual([viewer.ws]);
    expect(room.last(viewer, 'mode-notice')).toBeUndefined();
  });

  it('answers a competitor from their own world only', async () => {
    const room = await startedRoom('competition', 2);
    const [a, b] = room.clients;
    const world = () => room.storage.values.get(worldKey(a.id)) as ModeWorld;
    const command = edit(world().rev, 'mine');
    await room.send(a, command);
    a.packets.length = 0;
    for (const client of [a, b]) await room.send(client, resume([command.commandId], true));
    expect(room.last(a, 'receipts')).toMatchObject({
      rev: world().rev,
      receipts: [{ rev: world().rev, status: 'committed' }],
    });
    expect(room.last(a, 'state')).toMatchObject({ design: world().design });
    expect(room.last(b, 'receipts')).toMatchObject({ receipts: [{ status: 'unknown' }] });
  });

  it('keeps the turn deadline and the away grace across a restart', async () => {
    const room = await startedRoom('turns', 2, { turnSeconds: 60 });
    const [a, b] = room.clients;
    const { deadline } = (await room.state()).turn!;
    expect(deadline).toEqual(expect.any(Number));
    const again = await room.restart();
    const guest = again.join('editor', b.id);
    again.join('owner', a.id);
    again.tick(59_999);
    await again.send(guest, { t: 'mode-wake' });
    expect((await again.state()).turn).toMatchObject({ active: a.id, turnId: 1, deadline });
    again.tick(1);
    await again.send(guest, { t: 'mode-wake' });
    expect((await again.state()).turn).toMatchObject({ active: b.id, turnId: 2, last: 'expired' });
  });
});
