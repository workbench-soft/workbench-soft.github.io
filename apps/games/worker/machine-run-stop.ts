import type { MachineSimulation } from './machine-simulation.ts';
import type { RunHooks } from './machine-run-hooks.ts';
import { TIMEOUT_NOTICE, OVERLOAD_NOTICE } from './machine-run-notices.ts';
import { roomEvent, runCorrelation } from './kinetic-room-telemetry.ts';

export function stopFinishedRun(sim: MachineSimulation, hooks: RunHooks) {
  const overloaded = sim.clock.isOverloaded();
  if (hooks.hasPeers() && !sim.clock.expired && !overloaded) return false;
  const run = { run: runCorrelation(sim.clock.runId), tick: sim.clock.tick, elapsedMs: sim.clock.elapsedMs };
  const pendingTicks = sim.clock.pendingSteps;
  sim.stop();
  if (sim.clock.expired) {
    roomEvent(sim, 'run_timeout', run);
    hooks.broadcast(TIMEOUT_NOTICE);
  } else if (overloaded) {
    roomEvent(sim, 'run_overload', { ...run, pendingTicks });
    console.warn('KINETIC_RUN_OVERLOAD', { pendingTicks: sim.clock.pendingSteps });
    hooks.broadcast(OVERLOAD_NOTICE);
  }
  hooks.changed();
  return true;
}
