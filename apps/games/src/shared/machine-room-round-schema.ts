import { isBlueprint } from './machine-blueprint-schema.ts';
import { isLevel } from './machine-levels.ts';
import { decodeMissionProgressIdentity } from './machine-mission-progress.ts';
import { isRoundResult, validModeState } from './machine-room-mode-state.ts';
import {
  isCount,
  isRoundId,
  isTime,
  ROOM_MODES,
  ROOM_ROUND_SCHEMA,
  ROUND_SECONDS_LIMIT,
  ROUND_STATUSES,
  type RoomRound,
  type RoundLevel,
} from './machine-room-round.ts';
import { isV2Level, v2Seed } from './machine-v2-id.ts';

const isObject = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);
const nullable = <T>(value: unknown, check: (value: unknown) => value is T) => value === null || check(value);
const isSeconds = (value: unknown): value is number =>
  isCount(value) && (value as number) > 0 && (value as number) <= ROUND_SECONDS_LIMIT;

function isRoundLevel(value: unknown): value is RoundLevel {
  if (!isObject(value) || !isLevel(value.id)) return false;
  const seed = isV2Level(value.id) ? v2Seed(value.id) : null;
  if (value.seed !== seed) return false;
  if (value.identity === null) return value.id === -1;
  const identity = decodeMissionProgressIdentity(value.identity);
  return !!identity && identity.missionId === value.id;
}

function validMilestones(value: unknown): boolean {
  if (!isObject(value) || !isTime(value.createdAt)) return false;
  const later = [value.firstRunAt, value.wonAt, value.endedAt];
  return later.every((time) => time === null || (isTime(time) && time >= (value.createdAt as number)));
}

function validProgress(value: Record<string, unknown>): boolean {
  const { status, attempts, lastRunId, result, milestones } = value as RoomRound;
  if (!isCount(attempts) || !nullable(lastRunId, isRoundId) || !nullable(result, isRoundResult)) return false;
  // A result and its time travel together; an ended round may keep its result.
  // A room-v1 victory migrates without a known run, so it has no result.
  const won = result !== null || (status === 'won' && value.migratedFrom === 'room-v1');
  if ((result !== null) !== (milestones.wonAt !== null) || (status === 'won') !== (won && status !== 'ended'))
    return false;
  if ((status === 'ended') !== (milestones.endedAt !== null)) return false;
  if (status === 'lobby' && (attempts > 0 || result !== null)) return false;
  return attempts > 0 === (lastRunId !== null) && attempts > 0 === (milestones.firstRunAt !== null);
}

// Records saved by #1569 before the W09 policy alignment used other names.
const LEGACY_MODES: Record<string, string> = {
  'free-coop': 'free',
  'specialized-coop': 'specialized',
  'turn-coop': 'turns',
};

function upgradeRound(value: Record<string, unknown>): Record<string, unknown> {
  if (value.sequence !== undefined || value.round === undefined) return value;
  const { round, ...rest } = value;
  return { ...rest, sequence: round, mode: LEGACY_MODES[value.mode as string] ?? value.mode };
}

export function decodeRoomRound(input: unknown): RoomRound | undefined {
  if (!isObject(input)) return;
  const value = upgradeRound(input);
  if (value.schemaVersion !== ROOM_ROUND_SCHEMA) return;
  if (!isRoundId(value.roomId) || !isRoundId(value.roundId)) return;
  if (!isCount(value.sequence) || value.sequence < 1) return;
  if (!ROOM_MODES.includes(value.mode as never) || !ROUND_STATUSES.includes(value.status as never)) return;
  if (!isRoundLevel(value.level) || !isBlueprint(value.start) || !validMilestones(value.milestones)) return;
  if (!validProgress(value)) return;
  const policy = value.policy;
  if (!isObject(policy) || !nullable(policy.turnSeconds, isSeconds) || !nullable(policy.roundSeconds, isSeconds))
    return;
  if (value.migratedFrom !== undefined && value.migratedFrom !== 'room-v1') return;
  const round = value as RoomRound;
  if (!validModeState(round)) return;
  return structuredClone(round);
}
