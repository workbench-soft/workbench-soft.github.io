import { bodies, type Blueprint, type Body } from './machine.ts';
import { step } from './machine-physics.ts';
import { reached } from './machine-objectives.ts';
import { contacted } from './machine-contacts.ts';
import { drainImpact } from './machine-impacts.ts';
import { MAX_RUN_TICKS } from './machine-checkpoint.ts';

// Use the same stepping path for live simulation and reconstruction.
export function advanceRun(live: Body[], design: Blueprint, level: number): boolean {
  step(live, design.links);
  return reached(level, live, (id, kind) => contacted(live, id, kind));
}

export function replayRun(design: Blueprint, level: number, tick: number): Body[] {
  if (!Number.isSafeInteger(tick) || tick < 0 || tick > MAX_RUN_TICKS) throw new Error('Invalid replay tick');
  const live = bodies(design);
  for (let i = 1; i <= tick; i++) {
    if (advanceRun(live, design, level)) throw new Error('Replay encountered an earlier victory');
    // Impact events are transient audio effects; do not replay historical audio.
    if (i % 4 === 0) drainImpact(live);
  }
  drainImpact(live);
  return live;
}
