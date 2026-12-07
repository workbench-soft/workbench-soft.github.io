import type { InspectionCommand } from '../src/shared/machine-inspection-protocol.ts';
import { createReplayDocument } from '../src/shared/machine-replay-document.ts';
import { serializeControlledRun } from '../src/shared/machine-run-checkpoint.ts';
import type { MachineRoomSession } from './machine-room-session.ts';
import { uncommittedVictory } from './machine-run-control-view.ts';
import { runSwitchEvents } from './machine-switch-journal.ts';

export async function captureRoomReplay(
  session: MachineRoomSession,
  command: Extract<InspectionCommand, { t: 'replay-request' }>,
) {
  if (!session.controls.available || uncommittedVictory(session))
    throw Error('Wait for the simulation to finish saving.');
  const { sim, record } = session;
  if (record.rev !== command.expectedRev || session.controls.revision !== command.expectedControlRev)
    throw Error('The simulation changed. Capture its current run again.');
  if (sim.running) throw Error('Pause the simulation before capturing a replay.');
  if (!sim.clock.runId || !sim.clock.tick) throw Error('Run or Step the machine before capturing a replay.');
  const saved = await serializeControlledRun(record, sim.clock, session.controls.revision, runSwitchEvents(sim.live));
  if (!saved) throw Error('This run has no replayable checkpoint.');
  return createReplayDocument(record, saved);
}
