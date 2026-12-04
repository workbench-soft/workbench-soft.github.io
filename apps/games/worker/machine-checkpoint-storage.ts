import * as checkpoint from '../src/shared/machine-checkpoint.ts';
import { replayRun } from '../src/shared/machine-replay.ts';
import { serializeRun } from '../src/shared/machine-run-lifecycle.ts';
import type { RoomRecord } from '../src/shared/machine-room-record.ts';
import type { RoomStorage } from './machine-room-storage.ts';
import { runSwitchEvents, restoreSwitchEvents } from './machine-switch-journal.ts';
import type { RunSwitchEvent } from '../src/shared/machine-run-switch-events.ts';
import type { MachineSimulation } from './machine-simulation.ts';

export const CHECKPOINT_KEY = 'room-run-checkpoint-v1';

export async function saveCheckpoint(
  storage: RoomStorage,
  record: RoomRecord,
  sim: MachineSimulation,
  extra: Record<string, unknown> = {},
  events: readonly RunSwitchEvent[] = runSwitchEvents(sim.live),
) {
  if (sim.won) return false;
  const saved = await serializeRun(record, sim.clock, events);
  if (!saved) return false;
  await storage.put({ [CHECKPOINT_KEY]: saved, ...extra });
  return true;
}

export async function restoreCheckpoint(storage: RoomStorage, record: RoomRecord, sim: MachineSimulation) {
  const value = (await storage.get([CHECKPOINT_KEY])).get(CHECKPOINT_KEY);
  if (value == null || record.won) return;
  const saved = checkpoint.decodeCheckpoint(value);
  try {
    if (!saved || !(await checkpoint.matchesCheckpoint(saved, record))) throw new Error('Incompatible checkpoint');
    const live = replayRun(record.design, record.level, saved.tick, saved.switchEvents);
    sim.restore(live, saved);
    restoreSwitchEvents(live, saved.switchEvents ?? []);
    sim.recoveryNotice = 'Run restored from the last saved checkpoint. Resume when ready.';
  } catch {
    sim.recoveryNotice = 'Previous run could not be restored. Saved blueprint retained; start a new run.';
  }
}
