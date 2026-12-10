import { describe, expect, it } from 'vitest';
import { levelBlueprint } from './machine-levels.ts';
import { room, testClock } from './machine-room-round-fixture.ts';
import { roundFromRoom } from './machine-room-round-migrate.ts';
import { decodeRoomRound } from './machine-room-round-schema.ts';
import { advanceRound, endRound, startRound } from './machine-room-round-transition.ts';

const all = ['mechanic', 'electrician', 'operator'] as const;

describe('Kinetic room round transitions', () => {
  it('counts each run once and keeps the first validated result', async () => {
    const clock = testClock();
    const prev = room(-2);
    let round = await roundFromRoom(prev, clock);
    expect(await advanceRound(round, { prev, next: prev }, clock)).toBe(round);
    round = await advanceRound(round, { prev, next: prev, runId: 'run-1' }, clock);
    round = await advanceRound(round, { prev, next: prev, runId: 'run-1' }, clock);
    expect(round).toMatchObject({ attempts: 1, lastRunId: 'run-1', status: 'active' });
    const won = { ...prev, rev: 5, won: true };
    round = await advanceRound(round, { prev, next: won, runId: 'run-1', tick: 90 }, clock);
    expect(round).toMatchObject({ status: 'won', result: { runId: 'run-1', tick: 90, rev: 5 } });
    expect(round.result?.parts).toBe(prev.design.parts.length);
    const edited = { ...won, rev: 6, won: false };
    round = await advanceRound(round, { prev: won, next: edited }, clock);
    round = await advanceRound(round, { prev: edited, next: edited, runId: 'run-2' }, clock);
    const again = await advanceRound(round, { prev: edited, next: { ...edited, won: true }, tick: 5 }, clock);
    expect(again).toMatchObject({ attempts: 2, result: { runId: 'run-1', tick: 90 } });
    expect(decodeRoomRound(again)).toEqual(again);
  });

  it('starts the next round on a level change in the same mode', async () => {
    const clock = testClock();
    const prev = room(-2);
    const first = await roundFromRoom(prev, clock);
    const next = { ...room(0), rev: 9 };
    const round = await advanceRound(first, { prev, next, levelChange: true }, clock);
    expect(round).toMatchObject({ roomId: first.roomId, round: 2, attempts: 0, status: 'active', result: null });
    expect(round.roundId).not.toBe(first.roundId);
    expect(round.start).toEqual(levelBlueprint(0));
    expect(round.migratedFrom).toBeUndefined();
    expect(decodeRoomRound(round)).toEqual(round);
  });

  it('changes mode only through an explicit new round', async () => {
    const clock = testClock();
    const prev = room(-2);
    const first = await advanceRound(await roundFromRoom(prev, clock), { prev, next: prev, runId: 'r' }, clock);
    const turns = { mode: 'turn-coop' as const, start: prev.design, level: -2 };
    const turn = { order: ['a', 'b'], active: 'a', turnId: 't1', deadline: null, remainingMs: null };
    await expect(startRound(first, { ...turns, turn }, clock)).rejects.toThrow('End the current Kinetic round');
    const ended = endRound(first, clock);
    expect(decodeRoomRound(ended)).toEqual(ended);
    expect(endRound(ended, clock)).toBe(ended);
    const turnRound = await startRound(ended, { ...turns, turn }, clock);
    expect(turnRound).toMatchObject({ mode: 'turn-coop', round: 2, status: 'active', turn });
    await expect(startRound(ended, turns, clock)).rejects.toThrow('Invalid Kinetic round settings');
    const bad = { ...turn, active: 'c' };
    await expect(startRound(ended, { ...turns, turn: bad }, clock)).rejects.toThrow('Invalid');
    const next = await advanceRound(turnRound, { prev, next: room(0), levelChange: true }, clock);
    expect(next.turn).toMatchObject({ order: ['a', 'b'], active: 'a' });
    expect(next.turn?.turnId).not.toBe('t1');
  });

  it('validates specialized and competitive rosters', async () => {
    const clock = testClock();
    const prev = room(-2);
    const base = await roundFromRoom(prev, clock);
    const request = { start: prev.design, level: -2 };
    const roles = await startRound(
      base,
      { ...request, mode: 'specialized-coop', specializations: { a: [...all] } },
      clock,
    );
    expect(roles.specializations).toEqual({ a: all });
    const partial = { a: ['mechanic' as const], b: ['electrician' as const] };
    await expect(
      startRound(base, { ...request, mode: 'specialized-coop', specializations: partial }, clock),
    ).rejects.toThrow('Invalid Kinetic round settings');
    const entry = { rev: 0, attempts: 0, result: null, finished: false };
    const competitors = { a: entry, b: { ...entry, attempts: 3 } };
    const race = await startRound(base, { ...request, mode: 'competition', competitors }, clock);
    expect(race.status).toBe('lobby');
    await expect(
      startRound(base, { ...request, mode: 'competition', competitors: { a: entry } }, clock),
    ).rejects.toThrow('Invalid Kinetic round settings');
    const many = Object.fromEntries(Array.from({ length: 13 }, (_, i) => [`p${i}`, entry]));
    await expect(startRound(base, { ...request, mode: 'competition', competitors: many }, clock)).rejects.toThrow(
      'Invalid Kinetic round settings',
    );
    const next = await advanceRound(race, { prev, next: room(0), levelChange: true }, clock);
    expect(next.competitors?.b).toEqual(entry);
    expect(await advanceRound(race, { prev, next: prev, runId: 'r1' }, clock)).toMatchObject({ status: 'active' });
  });
});
