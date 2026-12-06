import { serializeControlledRun, type RunCheckpointV2 } from '../shared/machine-run-checkpoint.ts';
import { restoreSavedRun } from '../shared/machine-run-restore.ts';
import { RunTimebase } from '../shared/machine-run-timebase.ts';
import { createRun } from '../shared/machine-run-lifecycle.ts';
import { decodeLocalRun, type LocalRunRecord, type ControlledLocalRun } from './local-run-record.ts';
import { LocalRun } from './local-run.ts';

function roomRecord(run: LocalRun, won = false) {
  return {
    schemaVersion: 1 as const,
    design: run.draft.backup.design,
    rev: run.draft.revision,
    level: run.draft.backup.level,
    won,
  };
}

export async function captureLocalRun(run: LocalRun, stamp: number): Promise<ControlledLocalRun> {
  const timing = run.timing(),
    controlRev = run.controlRev,
    won = run.phase === 'victory';
  const position = { runId: run.runId, tick: run.tick, elapsedMs: run.elapsedMs, timing: () => timing };
  const checkpoint = await serializeControlledRun(roomRecord(run, won), position, controlRev, [...run.events], won);
  return {
    schemaVersion: 2,
    id: run.draft.id,
    revision: run.draft.revision,
    stamp,
    savedAt: Date.now(),
    won,
    controlRev,
    timing,
    ...(checkpoint ? { checkpoint } : {}),
  };
}

function controlledCheckpoint(saved: LocalRunRecord): RunCheckpointV2 | undefined {
  const checkpoint = saved.checkpoint;
  if (!checkpoint) return;
  if (checkpoint.schemaVersion === 2) return checkpoint;
  const clock = new RunTimebase();
  clock.restore(checkpoint.runId, checkpoint.tick, checkpoint.elapsedMs);
  return {
    ...checkpoint,
    schemaVersion: 2,
    controlRev: 0,
    timing: clock.timing(),
    phase: saved.won ? 'victory' : checkpoint.phase,
  };
}

export async function restoreLocalRun(run: LocalRun, value: LocalRunRecord) {
  try {
    const saved = decodeLocalRun(value);
    if (saved.id !== run.draft.id || saved.revision !== run.draft.revision) return false;
    const checkpoint = controlledCheckpoint(saved);
    if (!checkpoint) {
      run.reset();
      run.live = createRun(run.draft.backup.design);
      run.events = [];
      run.phase = 'edit';
      run.controlRev = 0;
      if (saved.schemaVersion === 2) {
        run.restore(undefined, 0, 0, saved.timing);
        run.controlRev = saved.controlRev;
      }
      return true;
    }
    const live = await restoreSavedRun(checkpoint, roomRecord(run, saved.won));
    run.live = live;
    run.restore(checkpoint.runId, checkpoint.tick, checkpoint.elapsedMs, checkpoint.timing);
    run.controlRev = checkpoint.controlRev;
    run.events = [...(checkpoint.switchEvents ?? [])];
    run.phase = checkpoint.phase;
    return true;
  } catch {
    return false;
  }
}
