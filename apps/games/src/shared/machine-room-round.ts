import type { Blueprint } from './machine.ts';
import type { MissionProgressIdentity } from './machine-mission-progress.ts';
import { PLAYER_LIMIT } from './machine-mode-types.ts';

// PRG01 round metadata. It is stored beside room-v1 and never replaces it.
export const ROOM_ROUND_SCHEMA = 1;
// Mode names match the W09 room policy, whose free mode is `free`.
export const ROOM_MODES = ['free', 'specialized', 'turns', 'competition'] as const;
export const ROUND_STATUSES = ['lobby', 'active', 'won', 'ended'] as const;
export const SPECIALIZATIONS = ['mechanic', 'electrician', 'operator'] as const;
export const ROUND_PARTICIPANT_LIMIT = PLAYER_LIMIT;
export const ROUND_SECONDS_LIMIT = 24 * 60 * 60;

export type RoomMode = (typeof ROOM_MODES)[number];
export type RoundStatus = (typeof ROUND_STATUSES)[number];
export type Specialization = (typeof SPECIALIZATIONS)[number];

export type RoundLevel = {
  id: number;
  seed: number | null;
  identity: MissionProgressIdentity | null;
};

export type RoundResult = { runId: string; tick: number; parts: number; rev: number; at: number };

export type RoundMilestones = {
  createdAt: number;
  firstRunAt: number | null;
  wonAt: number | null;
  endedAt: number | null;
};

export type RoundPolicy = { turnSeconds: number | null; roundSeconds: number | null };

export type TurnState = {
  order: string[];
  active: string;
  turnId: string;
  deadline: number | null;
  remainingMs: number | null;
};

export type CompetitorState = { rev: number; attempts: number; result: RoundResult | null; finished: boolean };

export type RoomRound = {
  schemaVersion: typeof ROOM_ROUND_SCHEMA;
  roomId: string;
  mode: RoomMode;
  roundId: string;
  sequence: number;
  status: RoundStatus;
  level: RoundLevel;
  start: Blueprint;
  attempts: number;
  lastRunId: string | null;
  result: RoundResult | null;
  milestones: RoundMilestones;
  policy: RoundPolicy;
  specializations?: Record<string, Specialization[]>;
  turn?: TurnState;
  competitors?: Record<string, CompetitorState>;
  migratedFrom?: 'room-v1';
};

// Participant, room, round, run and turn IDs share one bounded grammar.
export function isRoundId(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(value);
}

export function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

export function isTime(value: unknown): value is number {
  return isCount(value);
}

// The public part of a round in each state frame; no roster or result data.
export type RoundView = { mode: RoomMode; roundId: string; sequence: number; status: RoundStatus };

export function roundView(round: RoomRound): RoundView {
  return { mode: round.mode, roundId: round.roundId, sequence: round.sequence, status: round.status };
}
