import { timedRoomWrite } from './machine-checkpoint-timing.ts';
import { serializeControlledRun } from '../src/shared/machine-run-checkpoint.ts';
import type { RunSwitchEvent } from '../src/shared/machine-run-switch-events.ts';
import type { MachineRoomSession } from './machine-room-session.ts';
import type { RoomStorage } from './machine-room-storage.ts';
import { RUN_CONTROLS_KEY, type RunReceipt } from './machine-run-control-record.ts';
import { runSwitchEvents } from './machine-switch-journal.ts';
import { CHECKPOINT_KEY } from './machine-checkpoint-storage.ts';

export async function commitRunControl(
  session: MachineRoomSession,
  storage: RoomStorage,
  receipt?: RunReceipt,
  actor?: string,
  events: readonly RunSwitchEvent[] = runSwitchEvents(session.sim.live),
) {
  if (!session.controls.available) throw Error('Run controls unavailable. Reset this run.');
  const { record, sim, controls, campaign } = session;
  const next = controls.next(record, sim.clock.speed, receipt);
  const progress = await campaign.prepare(storage, record, record, actor);
  const checkpoint = await serializeControlledRun(record, sim.clock, next.controlRev, events);
  const round = await session.rounds.prepare({ prev: record, next: record, runId: sim.clock.runId });
  await timedRoomWrite(
    storage,
    {
      [RUN_CONTROLS_KEY]: next,
      [CHECKPOINT_KEY]: checkpoint ?? null,
      ...progress.writes,
      ...round.writes,
    },
    'control',
    !!checkpoint,
  );
  controls.committed(next);
  sim.controlRev = next.controlRev;
  campaign.committed(progress);
  session.rounds.committed(round);
}
