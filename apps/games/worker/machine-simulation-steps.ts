import type { Blueprint, Body } from '../src/shared/machine.ts';
import type { MachinePhase } from '../src/shared/machine-phase.ts';
import { advanceRun } from '../src/shared/machine-run-lifecycle.ts';
import type { RunClock } from './machine-run-clock.ts';
import type { RunMetrics } from './machine-run-metrics.ts';

export function simulationSteps(live: Body[], design: Blueprint, level: number, clock: RunClock, metrics: RunMetrics) {
  const steps = clock.stepsForFrame();
  for (let i = 0; i < steps; i++) {
    clock.tick++;
    const start = performance.now();
    const won = advanceRun(live, design, level);
    metrics.tick(performance.now() - start);
    if (won) return true;
  }
  return false;
}

export function simulationPhase(sim: { won: boolean; running: boolean; clock: RunClock }): MachinePhase {
  if (sim.won) return 'victory';
  if (sim.running) return 'running';
  if (sim.clock.expired) return 'timeout';
  return sim.clock.runId ? 'paused' : 'edit';
}
