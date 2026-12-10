import { seed, type Blueprint } from './machine.ts';
import { levelBlueprint } from './machine-levels.ts';
import { currentMissionProgressIdentity } from './machine-mission-progress.ts';
import type { RoomRecord } from './machine-room-record.ts';
import { ROOM_ROUND_SCHEMA, type RoomMode, type RoomRound, type RoundLevel } from './machine-room-round.ts';
import { isV2Level, v2Seed } from './machine-v2-id.ts';

// Injected so tests and replays get stable IDs and times.
export type RoundClock = { newId: () => string; now: () => number };

export const roundClock: RoundClock = {
  newId: () => crypto.randomUUID(),
  now: () => Date.now(),
};

export async function roundLevel(id: number): Promise<RoundLevel> {
  const identity = id === -1 ? undefined : await currentMissionProgressIdentity(id);
  if (id !== -1 && !identity) throw new Error('Unknown Kinetic round level');
  return { id, seed: isV2Level(id) ? v2Seed(id) : null, identity: identity ?? null };
}

// The same starting blueprint a level command loads.
export function levelStart(level: number): Blueprint {
  return level === -1 ? seed() : levelBlueprint(level);
}

export type FreshRound = {
  roomId: string;
  round: number;
  mode: RoomMode;
  level: number;
  start: Blueprint;
};

export async function freshRound(input: FreshRound, clock: RoundClock): Promise<RoomRound> {
  return {
    schemaVersion: ROOM_ROUND_SCHEMA,
    roomId: input.roomId,
    mode: input.mode,
    roundId: clock.newId(),
    round: input.round,
    status: input.mode === 'competition' ? 'lobby' : 'active',
    level: await roundLevel(input.level),
    start: structuredClone(input.start),
    attempts: 0,
    lastRunId: null,
    result: null,
    milestones: { createdAt: clock.now(), firstRunAt: null, wonAt: null, endedAt: null },
    policy: { turnSeconds: null, roundSeconds: null },
  };
}

// Existing rooms stay free cooperation. Attempts and earlier milestones are
// unknown, so they start empty instead of being invented.
export async function roundFromRoom(
  record: RoomRecord,
  clock: RoundClock,
  roomId = clock.newId(),
  round = 1,
): Promise<RoomRound> {
  const start = levelStart(record.level);
  const fresh = await freshRound({ roomId, round, mode: 'free-coop', level: record.level, start }, clock);
  return { ...fresh, status: record.won ? 'won' : 'active', migratedFrom: 'room-v1' };
}
