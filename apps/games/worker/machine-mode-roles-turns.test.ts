import { describe, expect, it } from 'vitest';
import { put, startedRoom } from './machine-mode-fixture.ts';

const parts = (room: { session: { record: { design: { parts: { id: string }[] } } } }) =>
  room.session.record.design.parts.map((p) => p.id);

describe('N06 specialization through the room', () => {
  it('lets three roles build an electromechanical circuit and rejects a raw foreign operation', async () => {
    const room = await startedRoom('roles', 3);
    const [mechanic, electrician, operator] = room.clients;
    const roles = (await room.state()).roles?.assignments;
    expect([roles?.[mechanic.id], roles?.[electrician.id], roles?.[operator.id]]).toEqual([
      ['mechanic'],
      ['electrician'],
      ['operator'],
    ]);
    await room.send(electrician, put('wheel-1', 'wheel', 400, 300));
    expect(room.last(electrician, 'mode-notice')).toEqual({ t: 'mode-notice', code: 'role-mechanic' });
    await room.send(mechanic, put('wheel-1', 'wheel', 400, 300));
    await room.send(mechanic, put('sensor-1', 'sensor', 250, 300));
    expect(room.last(mechanic, 'mode-notice')).toEqual({ t: 'mode-notice', code: 'role-electrician' });
    await room.send(electrician, put('sensor-1', 'sensor', 250, 300));
    expect(parts(room)).toEqual(expect.arrayContaining(['wheel-1', 'sensor-1']));
    await room.send(mechanic, { t: 'play' });
    expect(room.last(mechanic, 'mode-notice')).toEqual({ t: 'mode-notice', code: 'role-operator' });
  });

  it('combines roles for two players, transfers a missing role and keeps it after restart', async () => {
    const room = await startedRoom('roles', 2);
    const [host, guest] = room.clients;
    expect((await room.state()).roles?.assignments[host.id]).toEqual(['mechanic', 'operator']);
    room.leave(host);
    await room.send(guest, { t: 'role-claim', specialty: 'operator' });
    expect((await room.state()).roles?.assignments[guest.id]).toEqual(['electrician', 'operator']);
    const again = await room.restart();
    expect((await again.state()).roles?.assignments[guest.id]).toEqual(['electrician', 'operator']);
  });

  it('keeps viewers watching without a specialty', async () => {
    const room = await startedRoom('roles', 1);
    const viewer = room.join('viewer');
    await room.send(viewer, { t: 'role-claim', specialty: 'mechanic' });
    expect(room.last(viewer, 'mode-notice')).toEqual({ t: 'mode-notice', code: 'not-player' });
  });
});

describe('N07 turns through the room', () => {
  for (const count of [2, 3, 4])
    it(`rotates ${count} players with one accepted transaction per turn`, async () => {
      const room = await startedRoom('turns', count);
      for (let i = 0; i < count; i++) {
        const turn = (await room.state()).turn!;
        expect(turn.active).toBe(room.clients[i].id);
        const other = room.clients[(i + 1) % count];
        await room.send(other, put('other-' + i));
        expect(room.last(other, 'mode-notice')).toEqual({ t: 'mode-notice', code: 'not-your-turn' });
        await room.send(room.clients[i], { ...put('turn-' + i), turnId: turn.turnId });
        await room.send(room.clients[i], { ...put('again-' + i), turnId: turn.turnId });
      }
      expect(parts(room).filter((id) => id.startsWith('turn-'))).toHaveLength(count);
      expect(parts(room).some((id) => id.startsWith('again-') || id.startsWith('other-'))).toBe(false);
      expect((await room.state()).turn?.turnId).toBe(count + 1);
    });

  it('passes, rejects stale turn ids, expires timers and skips an absent player once', async () => {
    const room = await startedRoom('turns', 3, { turnSeconds: 60 });
    const [a, b, c] = room.clients;
    await room.send(a, { t: 'turn-pass', turnId: 1 });
    await room.send(a, { t: 'turn-pass', turnId: 1 });
    expect(room.last(a, 'mode-notice')).toEqual({ t: 'mode-notice', code: 'stale-turn' });
    expect((await room.state()).turn).toMatchObject({ active: b.id, turnId: 2 });
    room.tick(60_000);
    await room.send(c, { t: 'mode-wake' });
    expect((await room.state()).turn).toMatchObject({ active: c.id, turnId: 3, last: 'expired' });
    room.leave(c);
    await room.send(a, { t: 'mode-wake' });
    room.tick(29_000);
    await room.send(a, { t: 'mode-wake' });
    expect((await room.state()).turn?.active).toBe(c.id);
    room.tick(1_000);
    await room.send(a, { t: 'mode-wake' });
    await room.send(a, { t: 'mode-wake' });
    expect((await room.state()).turn).toMatchObject({ active: a.id, turnId: 4, last: 'away' });
  });

  it('recovers the turn after a restart between the edit and the turn record', async () => {
    const room = await startedRoom('turns', 2);
    const [a, b] = room.clients;
    await room.session.edit(put('crash') as never, undefined, a.id);
    const again = await room.restart();
    for (const client of [a, b]) again.join('editor', client.id);
    const replay = again.join('editor', a.id);
    await again.send(replay, { t: 'mode-sync' });
    expect((await again.state()).turn).toMatchObject({ active: b.id, turnId: 2, last: 'commit' });
  });
});
