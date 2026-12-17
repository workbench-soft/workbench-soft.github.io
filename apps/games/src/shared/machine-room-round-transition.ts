import type { RoomRecord } from './machine-room-record.ts';
import type { RoomRound } from './machine-room-round.ts';
import { freshRound, type RoundClock } from './machine-room-round-migrate.ts';

export type RoundEvent = {
  prev: RoomRecord;
  next: RoomRecord;
  levelChange?: boolean;
  runId?: string;
  tick?: number;
};

// A level change starts the next mission of the same round ID and timer policy.
async function nextLevelRound(round: RoomRound, next: RoomRecord, clock: RoundClock) {
  const { roomId, roundId, policy } = round;
  const fresh = await freshRound(
    { roomId, roundId, sequence: round.sequence + 1, level: next.level, start: next.design },
    clock,
  );
  return { ...fresh, policy };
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
