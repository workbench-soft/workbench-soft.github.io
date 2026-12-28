import { timedRoomWrite } from './machine-checkpoint-timing.ts';
import { decodeSavedRun, serializeControlledRun } from '../src/shared/machine-run-checkpoint.ts';
import { restoreSavedRun } from '../src/shared/machine-run-restore.ts';
import type { RoomRecord } from '../src/shared/machine-room-record.ts';
import type { RoomStorage } from './machine-room-storage.ts';
import { runSwitchEvents, restoreSwitchEvents } from './machine-switch-journal.ts';
import type { RunSwitchEvent } from '../src/shared/machine-run-switch-events.ts';
import type { MachineSimulation } from './machine-simulation.ts';
import type { RoomRunControls } from './machine-run-controls.ts';
import { SERVER_TEXT } from './machine-run-notices.ts';

export const CHECKPOINT_KEY = 'room-run-checkpoint-v1';

export async function saveCheckpoint(
  storage: RoomStorage,
  record: RoomRecord,
  sim: MachineSimulation,
  extra: Record<string, unknown> = {},
  events: readonly RunSwitchEvent[] = runSwitchEvents(sim.live),
) {
  if (sim.won) return false;
  const saved = await serializeControlledRun(record, sim.clock, sim.controlRev, events);
  if (!saved) return false;
  await timedRoomWrite(storage, { [CHECKPOINT_KEY]: saved, ...extra }, 'checkpoint', true);
  return true;
}

export async function restoreCheckpoint(
  storage: RoomStorage,
  record: RoomRecord,
  sim: MachineSimulation,
  controls?: RoomRunControls,
) {
  const value = (await storage.get([CHECKPOINT_KEY])).get(CHECKPOINT_KEY);
  if (value == null) return;
  const saved = decodeSavedRun(value);
  try {
    if (
      !saved ||
      (controls &&
        (!controls.available ||
          (saved.schemaVersion === 2 &&
            (saved.controlRev !== controls.revision || saved.timing.speed !== controls.speed))))
    )
      throw new Error('Incompatible checkpoint');
    const live = await restoreSavedRun(saved, record);
    sim.restore(live, saved);
    restoreSwitchEvents(live, saved.switchEvents ?? []);
    sim.recoveryNotice = SERVER_TEXT.runRestored;
  } catch {
    sim.recoveryNotice = SERVER_TEXT.runNotRestored;
  }
}
