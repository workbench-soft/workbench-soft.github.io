import { describe, expect, it } from 'vitest';
import { put, startedRoom } from './machine-mode-fixture.ts';
import { worldKey, type ModeWorld } from './machine-mode-store.ts';
import { EDIT_COMMAND, EDIT_PROTOCOL } from '../src/shared/machine-edit-envelope.ts';
import { ROOM_KEY } from './machine-room-storage.ts';

describe('PRG-S09 interrupted competition finalization', () => {
  it('repairs the shared revision before rematch and rejects an edit from the old world', async () => {
    const room = await startedRoom('competition', 2);
    const [owner, editor] = room.clients;
    const design = structuredClone(room.session.record.design);
    const sharedRev = room.session.record.rev;
    await room.send(owner, put('old'));
    const oldWorld = room.storage.values.get(worldKey(owner.id)) as ModeWorld;
    expect(oldWorld.rev).toBeGreaterThan(sharedRev);

    const write = room.storage.put.bind(room.storage);
    room.storage.put = async (entries) => {
      if (Object.hasOwn(entries, ROOM_KEY)) throw Error('Interrupted shared revision commit');
      await write(entries);
    };
    await expect(room.send(owner, { t: 'mode-end' })).rejects.toThrow('Interrupted shared revision commit');
    room.storage.put = write;
    const finished = await room.state();
    expect(finished.phase).toBe('finished');
    expect(room.session.record.rev).toBe(sharedRev);

    const restored = await room.restart();
    const host = restored.join('owner', owner.id);
    const peer = restored.join('editor', editor.id);
    const published: number[] = [];
    restored.modes.sendState = () => published.push(restored.session.record.rev);
    await restored.send(host, { t: 'mode-round', rematch: true });
    expect(restored.session.record.rev).toBe(oldWorld.rev + 1);
    expect(restored.session.record.design).toEqual(design);
    expect(published).toContain(oldWorld.rev + 1);
    expect((await restored.state()).phase).toBe('lobby');

    await restored.send(peer, { t: 'mode-ready', ready: true });
    await restored.send(host, { t: 'mode-start' });
    const freshWorld = restored.storage.values.get(worldKey(host.id)) as ModeWorld;
    expect(freshWorld.rev).toBeGreaterThan(oldWorld.rev);
    const writes = restored.storage.writes;
    const commandId = crypto.randomUUID();
    await restored.send(host, {
      t: EDIT_COMMAND,
      v: EDIT_PROTOCOL,
      commandId,
      expectedRev: oldWorld.rev,
      edit: put('stale'),
    });
    expect(restored.last(host, 'edit-reject')).toMatchObject({ commandId, reason: 'conflict' });
    expect(restored.storage.values.get(worldKey(host.id))).toEqual(freshWorld);
    expect(restored.storage.writes).toBe(writes);
  });

  it('publishes the shared snapshot after finishing and does not rewrite it on repeated sync', async () => {
    const room = await startedRoom('competition', 2);
    const owner = room.clients[0];
    const published: number[] = [];
    room.modes.sendState = () => published.push(room.session.record.rev);
    await room.send(owner, { t: 'mode-end' });
    const rev = room.session.record.rev;
    expect(published).toEqual([rev]);
    const writes = room.storage.writes;
    await room.send(owner, { t: 'mode-sync' });
    await room.send(owner, { t: 'mode-sync' });
    expect(published).toEqual([rev, rev, rev]);
    expect(room.session.record.rev).toBe(rev);
    expect(room.storage.writes).toBe(writes);
  });
});
