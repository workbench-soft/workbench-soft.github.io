import * as checkpoint from '../src/shared/machine-checkpoint.ts';
import { replayRun } from '../src/shared/machine-replay.ts';
import type { RoomRecord } from '../src/shared/machine-room-record.ts';
import type { RoomStorage } from './machine-room-storage.ts';
import type { MachineSimulation } from './machine-simulation.ts';

export const CHECKPOINT_KEY = 'room-run-checkpoint-v1';

export async function saveCheckpoint(
  storage: RoomStorage,
  record: RoomRecord,
  sim: MachineSimulation,
  extra: Record<string, unknown> = {},
) {
  const { runId, tick, elapsedMs } = sim.clock;
  const expired = elapsedMs >= checkpoint.RUN_BUDGET_MS || tick >= checkpoint.MAX_RUN_TICKS;
  if (!runId || sim.won || record.won) return false;
  const saved: checkpoint.RunCheckpoint = {
    schemaVersion: 1,
    engine: checkpoint.REPLAY_ENGINE,
    runId,
    revision: record.rev,
    blueprintHash: await checkpoint.blueprintHash(record),
    tick,
    elapsedMs,
    phase: expired ? 'timeout' : 'paused',
  };
  await storage.put({ [CHECKPOINT_KEY]: saved, ...extra });
  return true;
}

export async function restoreCheckpoint(storage: RoomStorage, record: RoomRecord, sim: MachineSimulation) {
  const value = (await storage.get([CHECKPOINT_KEY])).get(CHECKPOINT_KEY);
  if (value == null || record.won) return;
  const saved = checkpoint.decodeCheckpoint(value);
  try {
    if (!saved || !(await checkpoint.matchesCheckpoint(saved, record))) throw new Error('Incompatible checkpoint');
    const live = replayRun(record.design, record.level, saved.tick);
    sim.restore(live, saved);
    sim.recoveryNotice = 'Run restored from the last saved checkpoint. Resume when ready.';
  } catch {
    sim.recoveryNotice = 'Previous run could not be restored. Saved blueprint retained; start a new run.';
  }
}
