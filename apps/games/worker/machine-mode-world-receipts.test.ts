import { describe, expect, it } from 'vitest';
import { EDIT_COMMAND, EDIT_PROTOCOL } from '../src/shared/machine-edit-envelope.ts';
import { put, startedRoom } from './machine-mode-fixture.ts';
import { worldKey, type ModeWorld } from './machine-mode-store.ts';

function command(expectedRev: number, id: string, x = 200) {
  return { t: EDIT_COMMAND, v: EDIT_PROTOCOL, commandId: crypto.randomUUID(), expectedRev, edit: put(id, 'ball', x) };
}
type Room = Awaited<ReturnType<typeof startedRoom>>;
function savedWorld(room: Pick<Room, 'storage'>, actor: string) {
  return room.storage.values.get(worldKey(actor)) as ModeWorld;
}

describe('PRG-S02/S09 competitive world edit receipts', () => {
  it('replays the original receipt after restart and rejects stale or altered commands without writes', async () => {
    const room = await startedRoom('competition', 2);
    const [owner, editor] = room.clients;
    const original = savedWorld(room, owner.id).rev;
    const first = command(original, 'first');
    const second = command(original + 1, 'second', 250);
    await room.send(owner, first);
    await room.send(owner, second);
    await room.send(editor, first);
    expect(room.last(editor, 'edit-ack')).toEqual({ t: 'edit-ack', commandId: first.commandId, rev: original + 1 });
    const before = structuredClone(savedWorld(room, owner.id));
    const rival = structuredClone(savedWorld(room, editor.id));
    expect(before.rev).toBe(original + 2);
    expect(before.receipts).toHaveLength(2);

    const restored = await room.restart();
    const actor = restored.join('owner', owner.id);
    restored.join('editor', editor.id);
    await restored.send(actor, { t: 'mode-sync' });
    const writes = restored.storage.writes;
    await restored.send(actor, first);
    expect(restored.last(actor, 'edit-ack')).toEqual({
      t: 'edit-ack',
      commandId: first.commandId,
      rev: original + 1,
    });
    await restored.send(actor, { ...first, edit: put('changed') });
    expect(restored.last(actor, 'edit-reject')).toMatchObject({ commandId: first.commandId, reason: 'id-reused' });
    const stale = command(original, 'stale');
    await restored.send(actor, stale);
    expect(restored.last(actor, 'edit-reject')).toMatchObject({ commandId: stale.commandId, reason: 'conflict' });
    expect(restored.last(actor, 'state')).toMatchObject({ rev: before.rev, design: before.design });
    expect(restored.storage.writes).toBe(writes);
    expect(savedWorld(restored, owner.id)).toEqual(before);
    expect(savedWorld(restored, editor.id)).toEqual(rival);
  });

  it('retains legacy IDs without claiming a fingerprint and recovers an interrupted write', async () => {
    const room = await startedRoom('competition', 2);
    const owner = room.clients[0];
    const key = worldKey(owner.id);
    const legacy = command(savedWorld(room, owner.id).rev, 'legacy');
    await room.send(owner, legacy);
    const old = savedWorld(room, owner.id);
    const { receipts: _receipts, ...idOnly } = old;
    room.storage.values.set(key, idOnly);
    const restored = await room.restart();
    const actor = restored.join('owner', owner.id);
    await restored.send(actor, legacy);
    expect(restored.last(actor, 'edit-reject')).toMatchObject({ reason: 'conflict', commandId: legacy.commandId });
    expect(savedWorld(restored, owner.id)).toEqual(idOnly);

    const fresh = command(old.rev, 'fresh', 250);
    restored.storage.fail = true;
    await expect(restored.send(actor, fresh)).rejects.toThrow('Storage unavailable');
    restored.storage.fail = false;
    expect(savedWorld(restored, owner.id)).toEqual(idOnly);
    await restored.send(actor, fresh);
    expect(restored.last(actor, 'edit-ack')).toMatchObject({ commandId: fresh.commandId, rev: old.rev + 1 });
    expect(savedWorld(restored, owner.id).commands).toEqual([legacy.commandId, fresh.commandId]);
    expect(savedWorld(restored, owner.id).receipts).toHaveLength(1);
  });
});
