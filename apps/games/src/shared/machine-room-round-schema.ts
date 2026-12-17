import { isBlueprint } from './machine-blueprint-schema.ts';
import { isLevel } from './machine-levels.ts';
import { decodeMissionProgressIdentity } from './machine-mission-progress.ts';
import {
  isCount,
  isRoundId,
  isTime,
  ROOM_ROUND_SCHEMA,
  ROUND_SECONDS_LIMIT,
  ROUND_MODE,
  ROUND_STATUSES,
  type RoomRound,
  type RoundLevel,
  type RoundResult,
} from './machine-room-round.ts';
import { isV2Level, v2Seed } from './machine-v2-id.ts';

const isObject = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);
const nullable = <T>(value: unknown, check: (value: unknown) => value is T) => value === null || check(value);
const isSeconds = (value: unknown): value is number =>
  isCount(value) && (value as number) > 0 && (value as number) <= ROUND_SECONDS_LIMIT;

function isRoundResult(value: unknown): value is RoundResult {
  if (!isObject(value)) return false;
  const { runId, tick, parts, rev, at } = value;
  return isRoundId(runId) && isCount(tick) && isCount(parts) && isCount(rev) && isTime(at);
}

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

/** The mode a stored round names, after the old names. Another build may write one this build lacks. */
export function storedRoundMode(input: unknown): unknown {
  return isObject(input) ? upgradeRound(input).mode : undefined;
}

// Role, turn and competitor state belong to `kinetic-mode-v1`; a round never carries them.
const MODE_STATE = ['specializations', 'turn', 'competitors'];

export function decodeRoomRound(input: unknown): RoomRound | undefined {
  if (!isObject(input)) return;
  const value = upgradeRound(input);
  if (value.mode !== ROUND_MODE || MODE_STATE.some((key) => key in value)) return;
  if (value.schemaVersion !== ROOM_ROUND_SCHEMA) return;
  if (!isRoundId(value.roomId) || !isRoundId(value.roundId)) return;
  if (!isCount(value.sequence) || value.sequence < 1) return;
  if (!ROUND_STATUSES.includes(value.status as never)) return;
  if (!isRoundLevel(value.level) || !isBlueprint(value.start) || !validMilestones(value.milestones)) return;
  if (!validProgress(value)) return;
  const policy = value.policy;
  if (!isObject(policy) || !nullable(policy.turnSeconds, isSeconds) || !nullable(policy.roundSeconds, isSeconds))
    return;
  if (value.migratedFrom !== undefined && value.migratedFrom !== 'room-v1') return;
  return structuredClone(value as RoomRound);
}
