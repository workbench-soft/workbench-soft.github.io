import type { Blueprint } from './machine.ts';
import type { RoomRecord } from './machine-room-record.ts';
import type { RoomMode, RoomRound, RoundPolicy } from './machine-room-round.ts';
import { freshRound, type RoundClock } from './machine-room-round-migrate.ts';
import { decodeRoomRound } from './machine-room-round-schema.ts';

export type RoundEvent = {
  prev: RoomRecord;
  next: RoomRecord;
  levelChange?: boolean;
  runId?: string;
  tick?: number;
};

// A level change starts the next mission of the same policy round and mode. Competitors restart
// with empty worlds; roles and turn order carry over.
async function nextLevelRound(round: RoomRound, next: RoomRecord, clock: RoundClock) {
  const { roomId, roundId, mode, policy, specializations, turn, competitors } = round;
  const fresh = await freshRound(
    { roomId, roundId, mode, sequence: round.sequence + 1, level: next.level, start: next.design },
    clock,
  );
  const reset = competitors
    ? Object.fromEntries(
        Object.keys(competitors).map((id) => [id, { rev: 0, attempts: 0, result: null, finished: false }]),
      )
    : undefined;
  return {
    ...fresh,
    policy,
    ...(specializations ? { specializations } : {}),
    ...(turn ? { turn: { ...turn, turnId: clock.newId() } } : {}),
    ...(reset ? { competitors: reset } : {}),
  };
}

export async function advanceRound(round: RoomRound, event: RoundEvent, clock: RoundClock): Promise<RoomRound> {
  const { prev, next, runId, tick } = event;
  if (event.levelChange || next.level !== round.level.id) return nextLevelRound(round, next, clock);
  if (round.status === 'ended') return round;
  let out = round;
  if (runId && runId !== round.lastRunId) {
    out = {
      ...out,
      status: out.status === 'lobby' ? 'active' : out.status,
      attempts: out.attempts + 1,
      lastRunId: runId,
      milestones: { ...out.milestones, firstRunAt: out.milestones.firstRunAt ?? clock.now() },
    };
  }
  const victoryRun = runId ?? out.lastRunId;
  if (next.won && !prev.won && out.result === null && victoryRun) {
    const at = clock.now();
    out = {
      ...out,
      status: 'won',
      result: { runId: victoryRun, tick: tick ?? 0, parts: next.design.parts.length, rev: next.rev, at },
      milestones: { ...out.milestones, wonAt: at },
    };
  }
  return out;
}

export type RoundRequest = Pick<RoomRound, 'specializations' | 'turn' | 'competitors'> & {
  mode: RoomMode;
  start: Blueprint;
  level: number;
  policy?: RoundPolicy;
  /** The new W09 policy round ID; a fresh one when omitted. */
  roundId?: string;
};

// The explicit new round of 09: a mode can change before a round starts or
// after it ends, never in the middle of an attempted round.
export async function startRound(round: RoomRound, request: RoundRequest, clock: RoundClock): Promise<RoomRound> {
  if (round.status === 'active' && round.attempts > 0) throw new Error('End the current Kinetic round first');
  const { mode, start, level, policy, specializations, turn, competitors, roundId } = request;
  const fresh = await freshRound(
    { roomId: round.roomId, roundId, mode, sequence: round.sequence + 1, level, start },
    clock,
  );
  const candidate = { ...fresh, policy: policy ?? round.policy, specializations, turn, competitors };
  for (const key of ['specializations', 'turn', 'competitors'] as const)
    if (candidate[key] === undefined) delete candidate[key];
  const decoded = decodeRoomRound(candidate);
  if (!decoded) throw new Error('Invalid Kinetic round settings');
  return decoded;
}

export function endRound(round: RoomRound, clock: RoundClock): RoomRound {
  if (round.status === 'ended') return round;
  return { ...round, status: 'ended', milestones: { ...round.milestones, endedAt: clock.now() } };
}
