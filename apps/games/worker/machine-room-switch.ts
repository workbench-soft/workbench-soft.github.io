import type { Command } from '../src/shared/machine-commands.ts';
import type { RoomRecord } from '../src/shared/machine-room-record.ts';
import { applySwitchEvent, MAX_SWITCH_EVENTS, validSwitchTarget } from '../src/shared/machine-run-switch-events.ts';
import { saveCheckpoint } from './machine-checkpoint-storage.ts';
import { restoreSwitchEvents, runSwitchEvents } from './machine-switch-journal.ts';
import type { RoomStorage } from './machine-room-storage.ts';
import type { MachineSimulation } from './machine-simulation.ts';
import type { RunHooks } from './machine-run-hooks.ts';
import type { RunSwitchEvent } from '../src/shared/machine-run-switch-events.ts';

// Called within the room command queue. Freeze physics while committing the
// event and checkpoint together; an unsuccessful write never changes live state.
export async function commitRunSwitch(
  storage: RoomStorage,
  record: RoomRecord,
  sim: MachineSimulation,
  msg: Command,
  hooks: RunHooks,
  commit?: (events: readonly RunSwitchEvent[]) => Promise<void>,
): Promise<boolean> {
  const journal = runSwitchEvents(sim.live);
  if (
    msg.t !== 'run-switch' ||
    !sim.clock.runId ||
    msg.runId !== sim.clock.runId ||
    msg.switchRevision !== journal.length ||
    typeof msg.on !== 'boolean' ||
    typeof msg.id !== 'string' ||
    sim.won ||
    sim.clock.expired ||
    record.won
  )
    return false;
  const part = sim.live.find((p) => p.id === msg.id);
  if (!part || !validSwitchTarget(part, msg.on)) return false;
  if (part.kind === 'manualSwitch' && (part.switchOn ?? false) === msg.on) return true;
  if (journal.length >= MAX_SWITCH_EVENTS) return false;
  const resume = sim.running;
  sim.stop();
  if (sim.clock.expired) return false;
  const event = { tick: sim.clock.tick, partId: part.id, on: msg.on };
  const events = [...journal, event];
  if (commit) await commit(events);
  else if (!(await saveCheckpoint(storage, record, sim, {}, events))) throw Error('Switch checkpoint not saved');
  applySwitchEvent(sim.live, event);
  restoreSwitchEvents(sim.live, events);
  if (resume && hooks.hasPeers()) sim.play(record.design, record.level, hooks);
  return true;
}
