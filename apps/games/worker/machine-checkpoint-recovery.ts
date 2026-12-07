import type { MachineRoomSession } from './machine-room-session.ts';

export const CHECKPOINT_UNSAVED =
  'Simulation paused: checkpoint could not be saved. Resume or pause again to retry. ' +
  'A restart may lose recent movement.';
export const CHECKPOINT_RECOVERED =
  'Simulation paused and checkpoint saved after a storage interruption. Resume when ready.';

// The queue owns this operation. Stop physics before retrying, and never persist
// an uncommitted victory as an ordinary paused checkpoint.
export async function recoverPausedCheckpoint(session: MachineRoomSession) {
  const { sim } = session;
  sim.stop();
  if (!sim.clock.runId || sim.won) return false;
  try {
    await session.transition();
    sim.recoveryNotice = CHECKPOINT_RECOVERED;
    return true;
  } catch {
    sim.recoveryNotice = CHECKPOINT_UNSAVED;
    return false;
  }
}

export async function pauseAndPersist(session: MachineRoomSession) {
  const { sim } = session;
  const running = sim.running;
  sim.stop();
  try {
    if (running) await session.transition();
    else await session.checkpoint();
  } catch (error) {
    if (await recoverPausedCheckpoint(session)) return true;
    throw error;
  }
  if (sim.recoveryNotice !== CHECKPOINT_UNSAVED) return false;
  sim.recoveryNotice = CHECKPOINT_RECOVERED;
  return true;
}
