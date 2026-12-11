import { getLevel } from '../src/shared/machine-levels.ts';
import { terrainFailureCode } from '../src/shared/machine-terrain-failure-code.ts';
import type { MachineSimulation } from './machine-simulation.ts';
import type { RunHooks } from './machine-run-hooks.ts';
import { stopFinishedRun } from './machine-run-stop.ts';

export { stopFinishedRun };

// W17: a ball that touches a hazard or skips a gate ends the attempt at once,
// with a coded notice the client translates.
export function stopOnTerrainFailure(sim: MachineSimulation, level: number, hooks: RunHooks): boolean {
  const code = terrainFailureCode(getLevel(level), sim.live);
  if (!code) return false;
  sim.stop();
  hooks.broadcast({ t: 'notice', message: code });
  hooks.changed();
  return true;
}

// After a batch of steps: the timeout ends the run, or a terrain failure does.
export function stopAfterSteps(sim: MachineSimulation, level: number, hooks: RunHooks): boolean {
  return (sim.clock.expired && stopFinishedRun(sim, hooks)) || stopOnTerrainFailure(sim, level, hooks);
}
