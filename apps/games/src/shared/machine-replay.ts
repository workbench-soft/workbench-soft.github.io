import type { Blueprint, Body } from './machine.ts';
import { advanceRun, createRun } from './machine-run-lifecycle.ts';
export { advanceRun } from './machine-run-lifecycle.ts';
import { drainImpact } from './machine-impacts.ts';
import { MAX_RUN_TICKS } from './machine-checkpoint.ts';

export function replayRun(design: Blueprint, level: number, tick: number): Body[] {
  if (!Number.isSafeInteger(tick) || tick < 0 || tick > MAX_RUN_TICKS) throw new Error('Invalid replay tick');
  const live = createRun(design);
  for (let i = 1; i <= tick; i++) {
    if (advanceRun(live, design, level)) throw new Error('Replay encountered an earlier victory');
    // Impact events are transient audio effects; do not replay historical audio.
    if (i % 4 === 0) drainImpact(live);
  }
  drainImpact(live);
  return live;
}
