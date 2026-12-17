import { describe, expect, it } from 'vitest';
import { room, testClock } from '../src/shared/machine-room-round-fixture.ts';
import { decodeRoomRound } from '../src/shared/machine-room-round-schema.ts';
import { PRG01_FIELDS, pendingPrg01Fields, ROOM_DURABLE_KEYS } from './machine-room-durable-manifest.ts';
import { ROUND_BACKUP_KEY, ROUND_KEY, RoomRounds } from './machine-room-rounds.ts';
import { runHooks, runRoom } from './machine-run-control-fixture.ts';
import { TranslationStorage } from './machine-translate-fixture.ts';
import { roomState } from './machine-room-state.ts';
import { LEGACY_ROUND } from '../src/shared/machine-room-policy.ts';
import { MODE_KEY } from '../src/shared/machine-mode-types.ts';

describe('Kinetic durable room rounds', () => {
  it('migrates once, then reuses the stored round', async () => {
    const storage = new TranslationStorage();
    const rounds = new RoomRounds(testClock());
    await rounds.load(storage, room(-2));
    expect(storage.writes).toBe(1);
    const saved = storage.values.get(ROUND_KEY);
    expect(decodeRoomRound(saved)).toEqual(rounds.current);
    const again = new RoomRounds(testClock(5_000));
    await again.load(storage, room(-2));
    expect(storage.writes).toBe(1);
    expect(again.current).toEqual(saved);
  });

  it('reads records saved before the policy alignment', async () => {
    const storage = new TranslationStorage();
    const fresh = new RoomRounds(testClock());
    await fresh.load(storage, room(-2));
    const { sequence, ...rest } = fresh.current!;
    storage.values.set(ROUND_KEY, { ...rest, mode: 'free-coop', round: sequence, roundId: 'old-round' });
    const rounds = new RoomRounds(testClock());
    await rounds.load(storage, room(-2));
    expect(rounds.current).toMatchObject({ mode: 'free', sequence: 1, roundId: LEGACY_ROUND });
    expect(decodeRoomRound(storage.values.get(ROUND_KEY))?.roundId).toBe(LEGACY_ROUND);
  });

  it('backs up an invalid record and follows a rollback level change', async () => {
    const storage = new TranslationStorage();
    storage.values.set(ROUND_KEY, { schemaVersion: 9 });
    const rounds = new RoomRounds(testClock());
    await rounds.load(storage, room(-2));
    expect(storage.values.get(ROUND_BACKUP_KEY)).toEqual({ schemaVersion: 9 });
    const first = rounds.current!;
    const later = new RoomRounds(testClock(9_000));
    await later.load(storage, room(0));
    expect(later.current).toMatchObject({ roomId: first.roomId, sequence: 2, level: { id: 0 } });
  });

  it('writes only changed rounds and degrades without blocking the room', async () => {
    const storage = new TranslationStorage();
    const rounds = new RoomRounds(testClock());
    const prev = room(-2);
    expect(await rounds.prepare({ prev, next: prev })).toEqual({ writes: {} });
    await rounds.load(storage, prev);
    expect(await rounds.prepare({ prev, next: prev })).toEqual({ writes: {} });
    const plan = await rounds.prepare({ prev, next: prev, runId: 'run-1' });
    expect(plan.writes[ROUND_KEY]).toMatchObject({ attempts: 1 });
    rounds.committed(plan);
    expect(rounds.current?.attempts).toBe(1);
    const broken = await rounds.prepare({ prev, next: { ...prev, level: 0.5 }, levelChange: true });
    expect(broken).toEqual({ writes: {} });
  });

  it('commits attempts, victory and the round view with the room', async () => {
    const { session, storage } = await runRoom();
    const before = session.rounds.current!;
    expect(before).toMatchObject({ mode: 'free', level: { id: -1 }, attempts: 0 });
    session.sim.clock.prepare();
    await session.transition();
    expect(storage.values.get(ROUND_KEY)).toMatchObject({ attempts: 1, lastRunId: session.sim.clock.runId });
    await session.victory();
    expect(storage.values.get(ROUND_KEY)).toMatchObject({ status: 'won', result: { rev: session.record.rev } });
    expect(before.roundId).toBe(LEGACY_ROUND);
    const state = roomState(session.record, session.sim, 1, 0, session.rounds.current);
    expect(state.round).toEqual({ mode: 'free', roundId: before.roundId, sequence: 1, status: 'won' });
    await session.transport({ t: 'level', level: -2 }, runHooks);
    expect(storage.values.get(ROUND_KEY)).toMatchObject({ sequence: 2, level: { id: -2 }, attempts: 0 });
  });

  it('maps every PRG01 field to a durable key or an owner', () => {
    expect(ROOM_DURABLE_KEYS).toContain(ROUND_KEY);
    expect(ROOM_DURABLE_KEYS.every((key) => /^room-[a-z-]+-?v1$|^room-v1$/.test(key))).toBe(true);
    expect(pendingPrg01Fields()).toEqual([]);
    for (const field of ['mode', 'specializations', 'activeTurn', 'competitorSummary', 'competitorWorlds'] as const)
      expect(PRG01_FIELDS[field]).toEqual([MODE_KEY]);
    expect(ROOM_DURABLE_KEYS).not.toContain(MODE_KEY);
    expect(Object.keys(PRG01_FIELDS)).toHaveLength(34);
  });
});
