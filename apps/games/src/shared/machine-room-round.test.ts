import { describe, expect, it } from 'vitest';
import { seed } from './machine.ts';
import { levelBlueprint } from './machine-levels.ts';
import { room, testClock } from './machine-room-round-fixture.ts';
import { currentRoundResult, roundCompatibility } from './machine-room-round-compat.ts';
import { roundFromRoom } from './machine-room-round-migrate.ts';
import { decodeRoomRound, storedRoundMode } from './machine-room-round-schema.ts';
import { v2LevelId } from './machine-v2-id.ts';

describe('Kinetic room round migration', () => {
  it('derives a free cooperative round from an existing room', async () => {
    const round = await roundFromRoom(room(-2), testClock());
    expect(round).toMatchObject({
      schemaVersion: 1,
      roomId: 'id-1',
      roundId: 'id-2',
      sequence: 1,
      mode: 'free',
      status: 'active',
      attempts: 0,
      lastRunId: null,
      result: null,
      migratedFrom: 'room-v1',
    });
    expect(round.start).toEqual(levelBlueprint(-2));
    expect(round.level.identity?.missionId).toBe(-2);
    expect(round.level.identity?.missionRevision).toMatch(/^[a-f0-9]{64}$/);
    expect(decodeRoomRound(JSON.parse(JSON.stringify(round)))).toEqual(round);
  });

  it('keeps a legacy victory without inventing its run', async () => {
    const round = await roundFromRoom(room(0, true), testClock());
    expect(round).toMatchObject({ status: 'won', result: null, milestones: { wonAt: null } });
    expect(decodeRoomRound(round)).toEqual(round);
    const { migratedFrom: _, ...unmigrated } = round;
    expect(decodeRoomRound(unmigrated)).toBeUndefined();
  });

  it('records the sandbox without an identity and the V2 seed', async () => {
    const sandbox = await roundFromRoom(room(-1), testClock());
    expect(sandbox.level).toEqual({ id: -1, seed: null, identity: null });
    expect(sandbox.start).toEqual(seed());
    const id = v2LevelId(7);
    const generated = await roundFromRoom({ ...room(-2), level: id }, testClock());
    expect(generated.level.seed).toBe(7);
    expect(decodeRoomRound(generated)).toEqual(generated);
    expect(decodeRoomRound({ ...generated, level: { ...generated.level, seed: 8 } })).toBeUndefined();
  });

  it('rejects malformed records', async () => {
    const round = await roundFromRoom(room(-2), testClock());
    const bad = [
      { ...round, schemaVersion: 2 },
      { ...round, mode: 'solo' },
      { ...round, status: 'paused' },
      { ...round, sequence: 0 },
      { ...round, roomId: 'room id' },
      { ...round, attempts: Number.NaN },
      { ...round, attempts: 1 },
      { ...round, start: { parts: 'x', links: [] } },
      { ...round, policy: { turnSeconds: 0, roundSeconds: null } },
      { ...round, policy: { turnSeconds: null, roundSeconds: 86_401 } },
      { ...round, milestones: { ...round.milestones, endedAt: 5 } },
      { ...round, status: 'ended' },
      { ...round, level: { ...round.level, identity: null } },
      { ...round, level: { ...round.level, id: 0 } },
      { ...round, migratedFrom: 'room-v0' },
      { ...round, specializations: { a: ['mechanic', 'electrician', 'operator'] } },
      { ...round, turn: { order: ['a'], active: 'a', turnId: 't', deadline: null, remainingMs: null } },
      { ...round, mode: 'turns' },
      null,
      [],
    ];
    for (const value of bad) expect(decodeRoomRound(value)).toBeUndefined();
  });

  it('names the mode of a stored record, old names included', async () => {
    const round = await roundFromRoom(room(-2), testClock());
    const { sequence, ...rest } = round;
    expect(storedRoundMode({ ...rest, round: sequence, mode: 'free-coop' })).toBe('free');
    expect(storedRoundMode({ ...round, mode: 'turns' })).toBe('turns');
    expect(storedRoundMode(null)).toBeUndefined();
  });
});

describe('Kinetic room round compatibility', () => {
  it('marks a round from an older solver as historical, never current', async () => {
    const round = await roundFromRoom(room(-2), testClock());
    expect(await roundCompatibility(round)).toBe('current');
    const result = { runId: 'r', tick: 4, parts: 1, rev: 5, at: 2_000 };
    const won = { ...round, status: 'won' as const, result, milestones: { ...round.milestones, wonAt: 2_000 } };
    expect(await currentRoundResult(won)).toEqual(result);
    const identity = { ...round.level.identity!, solverVersion: 'kinetic-planck-old' };
    const old = { ...won, level: { ...round.level, identity } };
    expect(await roundCompatibility(old)).toBe('historical');
    expect(await currentRoundResult(old)).toBeNull();
    const sandbox = await roundFromRoom(room(-1), testClock());
    expect(await roundCompatibility(sandbox)).toBe('current');
  });
});
