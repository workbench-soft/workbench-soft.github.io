import { describe, expect, it } from 'vitest';
import { put, startedRoom } from './machine-mode-fixture.ts';
import { resumeInMode } from './machine-mode-resume.ts';
import { modeRuntime } from './machine-mode-store.ts';

// A turn and the host role wait 30 seconds for an absent player.
const AWAY = [1, 5, 30] as const;

async function awayFor(mode: string, seconds: number, extra = {}) {
  const room = await startedRoom(mode, 3, extra);
  const [host, guest] = room.clients;
  room.leave(host);
  await room.send(guest, { t: 'mode-wake' });
  room.tick(seconds * 1000);
  await room.send(guest, { t: 'mode-wake' });
  return { room, host, guest };
}

describe('N03 disconnects of 1, 5 and 30 seconds', () => {
  it.each(AWAY)('keeps the place in the turn order after %i s, and the turn itself below 30 s', async (seconds) => {
    const { room, host, guest } = await awayFor('turns', seconds);
    const { turn, players } = await room.state();
    expect(turn?.active).toBe(seconds < 30 ? host.id : guest.id);
    expect(turn?.order).toHaveLength(3);
    const back = room.join('owner', host.id);
    await room.send(back, { t: 'mode-sync' });
    const after = await room.state();
    expect(after.turn).toEqual(turn);
    expect(after.players).toHaveLength(players.length);
    expect(after.players.find((p) => p.participantId === host.id)?.awayAt).toBeUndefined();
    await room.send(back, put('built'));
    expect(room.session.record.design.parts.some((p) => p.id === 'built')).toBe(seconds < 30);
  });

  it.each(AWAY)('gives a specialist their role back after %i s', async (seconds) => {
    const { room, host } = await awayFor('roles', seconds);
    const back = room.join('owner', host.id);
    await room.send(back, { t: 'mode-sync' });
    expect((await room.state()).roles?.assignments[host.id]).toEqual(['mechanic']);
    await room.send(back, put('wheel', 'wheel', 400, 900));
    expect(room.session.record.design.parts.some((p) => p.id === 'wheel')).toBe(true);
  });

  it.each(AWAY)('returns a competitor to their own machine after %i s', async (seconds) => {
    const room = await startedRoom('competition', 2);
    const [host, guest] = room.clients;
    await room.send(host, put('mine'));
    room.leave(host);
    await room.send(guest, { t: 'mode-wake' });
    room.tick(seconds * 1000);
    await room.send(guest, put('theirs'));
    const back = room.join('owner', host.id);
    const runtime = await modeRuntime(room.session, room.storage, room.session.record.level);
    resumeInMode(
      room.modes,
      runtime,
      back.ws,
      { t: 'resume', v: 1, lastRev: 0, pending: [], snapshot: true },
      () => {},
    );
    const { parts } = room.last(back, 'state')!.design as { parts: { id: string }[] };
    expect(parts.map((p) => p.id)).toContain('mine');
    expect(parts.map((p) => p.id)).not.toContain('theirs');
    expect((await room.state()).competition?.competitors[0]).toMatchObject({ status: 'building' });
  });
});

describe('N08 build time', () => {
  it('ends the round for everyone when it runs out, and a late edit or attempt changes nothing', async () => {
    const room = await startedRoom('competition', 3, { buildSeconds: 300 });
    const [host, guest] = room.clients;
    room.tick(299_000);
    await room.send(guest, { t: 'mode-wake' });
    expect((await room.state()).phase).toBe('playing');
    await room.send(host, put('in-time'));
    room.tick(1_000);
    await room.send(guest, put('late'));
    await room.send(guest, { t: 'comp-attempt' });
    await room.send(guest, { t: 'mode-wake' });
    const state = await room.state();
    expect(state).toMatchObject({ phase: 'finished', competition: { pending: [] } });
    expect(state.results).toHaveLength(3);
    const { worlds } = await modeRuntime(room.session, room.storage, room.session.record.level);
    const built = (id: string) => worlds.get(id)!.design.parts.map((p) => p.id);
    expect(built(host.id)).toContain('in-time');
    expect(built(guest.id)).not.toContain('late');
  });
});
