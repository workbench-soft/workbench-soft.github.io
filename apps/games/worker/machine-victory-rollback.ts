import { replayRun } from '../src/shared/machine-replay.ts';
import type { RoomRecord } from '../src/shared/machine-room-record.ts';
import type { MachineSimulation } from './machine-simulation.ts';
import { restoreSwitchEvents, runSwitchEvents } from './machine-switch-journal.ts';

// A failed automatic victory must leave a replayable paused world, not an uncommitted winning tick.
export function rollbackVictory(sim: MachineSimulation, record: RoomRecord) {
  sim.stop();
  const events = [...runSwitchEvents(sim.live)];
  const tick = Math.max(0, sim.clock.tick - 1),
    timing = sim.clock.timing();
  sim.live = replayRun(record.design, record.level, tick, events);
  sim.clock.restore(sim.clock.runId, tick, sim.clock.elapsedMs, timing);
  sim.won = false;
  restoreSwitchEvents(sim.live, events);
}
