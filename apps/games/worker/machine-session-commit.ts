import type { Command } from '../src/shared/machine-commands.ts';
import type { RoomRecord } from '../src/shared/machine-room-record.ts';
import { serializeControlledRun } from '../src/shared/machine-run-checkpoint.ts';
import { blueprintHash } from '../src/shared/machine-checkpoint.ts';
import { appendReceipt, type EditReceipt } from './machine-edit-receipts.ts';
import type { MachineRoomSession } from './machine-room-session.ts';
import { saveRoom, type RoomStorage } from './machine-room-storage.ts';
import { HISTORY_KEY } from './machine-history-record.ts';
import { RUN_CONTROLS_KEY, type RunReceipt } from './machine-run-control-record.ts';
import { CHECKPOINT_KEY } from './machine-checkpoint-storage.ts';
import { runSwitchEvents } from './machine-switch-journal.ts';

export async function commitSession(
  session: MachineRoomSession,
  storage: RoomStorage,
  next: RoomRecord,
  entries: EditReceipt[],
  receipt?: EditReceipt,
  command?: Command,
  runReceipt?: RunReceipt,
  actor?: string,
) {
  const receipts = receipt ? appendReceipt(entries, receipt) : undefined;
  const progress = await session.campaign.prepare(
    storage,
    session.record,
    next,
    actor ?? receipt?.actorId,
    command?.t === 'level',
  );
  const round = await session.rounds.prepare({
    prev: session.record,
    next,
    levelChange: command?.t === 'level',
    runId: runReceipt?.runId ?? (next.won ? session.sim.clock.runId : undefined),
    tick: session.sim.clock.tick,
  });
  const history = await session.history.prepare(session.record, next, receipt, command);
  const controls = session.controls.next(
    next,
    next.won ? session.sim.clock.speed : 1,
    runReceipt,
    await blueprintHash(next),
  );
  const checkpoint = next.won
    ? await serializeControlledRun(
        next,
        session.sim.clock,
        controls.controlRev,
        runSwitchEvents(session.sim.live),
        true,
      )
    : command?.t === 'play' && runReceipt?.runId
      ? await serializeControlledRun(
          next,
          {
            runId: runReceipt.runId,
            tick: 0,
            elapsedMs: 0,
            timing: () => ({ speed: 1, elapsedUs: 0, demandUnits: 0 }),
          },
          controls.controlRev,
        )
      : undefined;
  await saveRoom(
    storage,
    next,
    receipts,
    progress.campaign,
    {
      ...progress.writes,
      ...round.writes,
      [HISTORY_KEY]: history,
      [RUN_CONTROLS_KEY]: controls,
      ...(checkpoint ? { [CHECKPOINT_KEY]: checkpoint } : {}),
    },
    { record: session.record, receipts: entries },
  );
  session.campaign.committed(progress);
  session.history.committed(history);
  session.rounds.committed(round);
  session.controls.committed(controls);
  session.sim.controlRev = controls.controlRev;
  return receipts ?? entries;
}
