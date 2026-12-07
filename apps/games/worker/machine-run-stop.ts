import type { MachineSimulation } from './machine-simulation.ts';
import type { RunHooks } from './machine-run-hooks.ts';
import { TIMEOUT_NOTICE, OVERLOAD_NOTICE } from './machine-run-notices.ts';

export function stopFinishedRun(sim: MachineSimulation, hooks: RunHooks) {
  const overloaded = sim.clock.isOverloaded();
  if (hooks.hasPeers() && !sim.clock.expired && !overloaded) return false;
  sim.stop();
  if (sim.clock.expired) hooks.broadcast(TIMEOUT_NOTICE);
  else if (overloaded) {
    console.warn('KINETIC_RUN_OVERLOAD', { pendingTicks: sim.clock.pendingSteps });
    hooks.broadcast(OVERLOAD_NOTICE);
  }
  hooks.changed();
  return true;
}
