import { describe, expect, it } from 'vitest';
import { put, startedRoom } from './machine-mode-fixture.ts';
import { worldKey } from './machine-mode-store.ts';
import { MODE_KEY } from '../src/shared/machine-mode-types.ts';

type Room = Awaited<ReturnType<typeof startedRoom>>;

// Fails every write that carries the mode record, as a full or unreachable storage does.
async function withFault(room: Room, act: () => Promise<unknown>) {
  const write = room.storage.put.bind(room.storage);
  room.storage.put = async (entries) => {
    if (Object.hasOwn(entries, MODE_KEY)) throw new Error('Storage unavailable');
    await write(entries);
  };
  await expect(act()).rejects.toThrow('Storage unavailable');
  room.storage.put = write;
}

describe('PRG-S10 failed mode write', () => {
  it('leaves the role free, so the same claim works once storage returns', async () => {
    const room = await startedRoom('roles', 2);
    const [host, guest] = room.clients;
    room.leave(host);
    const before = await room.state();
    const claim = { t: 'role-claim', specialty: 'operator' };
    await withFault(room, () => room.send(guest, claim));
    expect(await room.state()).toEqual(before);
    await room.send(guest, claim);
    expect((await room.state()).roles?.assignments[guest.id]).toEqual(['electrician', 'operator']);
  });

  it('counts a committed edit as one turn after the turn record failed', async () => {
    const room = await startedRoom('turns', 2);
    const [first, second] = room.clients;
    await withFault(room, () => room.send(first, { ...put('built'), turnId: 1 }));
    expect(room.session.record.design.parts.some((part) => part.id === 'built')).toBe(true);
    const again = await room.restart();
    const [back] = [again.join('owner', first.id), again.join('editor', second.id)];
    await again.send(back, { t: 'mode-sync' });
    await again.send(back, { ...put('extra'), turnId: 1 });
    expect((await again.state()).turn).toMatchObject({ active: second.id, turnId: 2, last: 'commit' });
    expect(again.session.record.design.parts.some((part) => part.id === 'extra')).toBe(false);
  });

  it('keeps a competitor world and its revision together', async () => {
    const room = await startedRoom('competition', 2);
    const [host] = room.clients;
    const before = structuredClone(room.storage.values.get(worldKey(host.id)));
    await withFault(room, () => room.send(host, put('lost')));
    expect(room.storage.values.get(worldKey(host.id))).toEqual(before);
    await withFault(room, () => room.send(host, { t: 'comp-attempt' }));
    expect((await room.state()).competition).toMatchObject({ pending: [], competitors: [{ status: 'building' }, {}] });
    await room.send(host, put('kept'));
    expect(room.last(host, 'state')).toMatchObject({ rev: (before as { rev: number }).rev + 1 });
  });
});
