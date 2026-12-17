import { describe, expect, it } from 'vitest';
import { levelBlueprint } from './machine-levels.ts';
import { room, testClock } from './machine-room-round-fixture.ts';
import { roundFromRoom } from './machine-room-round-migrate.ts';
import { decodeRoomRound } from './machine-room-round-schema.ts';
import { advanceRound } from './machine-room-round-transition.ts';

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
    expect(round).toMatchObject({ roomId: first.roomId, sequence: 2, attempts: 0, status: 'active', result: null });
    expect(round.roundId).toBe(first.roundId);
    expect(round.start).toEqual(levelBlueprint(0));
    expect(round.migratedFrom).toBeUndefined();
    expect(decodeRoomRound(round)).toEqual(round);
  });

  it('keeps the timer policy across a level change', async () => {
    const clock = testClock();
    const prev = room(-2);
    const policy = { turnSeconds: 60, roundSeconds: 600 };
    const first = { ...(await roundFromRoom(prev, clock)), policy };
    const next = await advanceRound(first, { prev, next: room(0), levelChange: true }, clock);
    expect(next).toMatchObject({ mode: 'free', status: 'active', policy });
    expect(decodeRoomRound(next)).toEqual(next);
  });
});
