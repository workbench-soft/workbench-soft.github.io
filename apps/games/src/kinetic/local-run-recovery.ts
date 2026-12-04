import { matchesCheckpoint } from '../shared/machine-checkpoint.ts';
import { advanceRun, serializeRun } from '../shared/machine-run-lifecycle.ts';
import { replayRun } from '../shared/machine-replay.ts';
import type { LocalRunRecord } from './local-run-record.ts';
import { LocalRun } from './local-run.ts';

function roomRecord(run: LocalRun) {
  return {
    schemaVersion: 1 as const,
    design: run.draft.backup.design,
    rev: run.draft.revision,
    level: run.draft.backup.level,
    won: false,
  };
}

export async function captureLocalRun(run: LocalRun, stamp: number): Promise<LocalRunRecord> {
  const position = { runId: run.runId, tick: run.tick, elapsedMs: Math.round(run.elapsedMs) };
  const won = run.phase === 'victory';
  const checkpoint = await serializeRun(roomRecord(run), position, [...run.events]);
  return {
    schemaVersion: 1,
    id: run.draft.id,
    revision: run.draft.revision,
    stamp,
    savedAt: Date.now(),
    won,
    ...(checkpoint ? { checkpoint } : {}),
  };
}

export async function restoreLocalRun(run: LocalRun, saved: LocalRunRecord) {
  const checkpoint = saved.checkpoint;
  if (saved.id !== run.draft.id || saved.revision !== run.draft.revision || !checkpoint) return false;
  if (!(await matchesCheckpoint(checkpoint, roomRecord(run)))) return false;
  const tick = checkpoint.tick - (saved.won ? 1 : 0);
  if (saved.won && checkpoint.switchEvents?.some((event) => event.tick > tick)) return false;
  const live = replayRun(run.draft.backup.design, run.draft.backup.level, tick, checkpoint.switchEvents);
  if (saved.won && !advanceRun(live, run.draft.backup.design, run.draft.backup.level)) return false;
  run.live = live;
  run.runId = checkpoint.runId;
  run.tick = checkpoint.tick;
  run.elapsedMs = checkpoint.elapsedMs;
  run.events = [...(checkpoint.switchEvents ?? [])];
  run.phase = saved.won ? 'victory' : checkpoint.phase;
  return true;
}
