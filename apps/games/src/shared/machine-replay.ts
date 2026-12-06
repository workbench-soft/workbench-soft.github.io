import type { Blueprint, Body } from './machine.ts';
import { advanceRun, createRun } from './machine-run-lifecycle.ts';
export { advanceRun } from './machine-run-lifecycle.ts';
import { drainImpact } from './machine-impacts.ts';
import { drainSoundImpacts } from './machine-sound-impacts.ts';
import { applySwitchEvent, decodeSwitchEvents, type RunSwitchEvent } from './machine-run-switch-events.ts';
import { MAX_RUN_TICKS } from './machine-checkpoint.ts';

export function replayRun(
  design: Blueprint,
  level: number,
  tick: number,
  switchEvents?: readonly RunSwitchEvent[],
): Body[] {
  if (!Number.isSafeInteger(tick) || tick < 0 || tick > MAX_RUN_TICKS) throw new Error('Invalid replay tick');
  const events = decodeSwitchEvents(switchEvents, tick);
  if (!events) throw Error('Invalid run switch journal');
  const live = createRun(design);
  let next = 0;
  function applyAt(completed: number) {
    while (events![next]?.tick === completed) {
      if (!applySwitchEvent(live, events![next++])) throw Error('Invalid run switch target');
    }
  }
  applyAt(0);
  for (let i = 1; i <= tick; i++) {
    if (advanceRun(live, design, level)) throw new Error('Replay encountered an earlier victory');
    applyAt(i);
    // Impact events are transient audio effects; do not replay historical audio.
    if (i % 4 === 0) {
      drainImpact(live);
      drainSoundImpacts(live);
    }
  }
  drainImpact(live);
  drainSoundImpacts(live);
  return live;
}
