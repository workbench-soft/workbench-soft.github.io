import type { InspectionCommand } from '../src/shared/machine-inspection-protocol.ts';
import { createReplayDocument } from '../src/shared/machine-replay-document.ts';
import { serializeControlledRun } from '../src/shared/machine-run-checkpoint.ts';
import type { MachineRoomSession } from './machine-room-session.ts';
import { uncommittedVictory } from './machine-run-control-view.ts';
import { runSwitchEvents } from './machine-switch-journal.ts';
import { SERVER_TEXT } from './machine-run-notices.ts';

export async function captureRoomReplay(
  session: MachineRoomSession,
  command: Extract<InspectionCommand, { t: 'replay-request' }>,
) {
  if (!session.controls.available || uncommittedVictory(session)) throw Error(SERVER_TEXT.replaySaving);
  const { sim, record } = session;
  if (record.rev !== command.expectedRev || session.controls.revision !== command.expectedControlRev)
    throw Error(SERVER_TEXT.replayChanged);
  if (sim.running) throw Error(SERVER_TEXT.replayPause);
  if (!sim.clock.runId || !sim.clock.tick) throw Error(SERVER_TEXT.replayRun);
  const saved = await serializeControlledRun(record, sim.clock, session.controls.revision, runSwitchEvents(sim.live));
  if (!saved) throw Error(SERVER_TEXT.replayNoCheckpoint);
  return createReplayDocument(record, saved);
}
