import type { Body, Part } from './machine.ts';
import { applySwitchEvent } from './machine-run-switch-events.ts';
import { MAX_RUN_TICKS } from './machine-checkpoint.ts';
import { missionInputEvents } from './machine-input-validation.ts';

export { missionInputEvents as referenceInputEvents } from './machine-input-validation.ts';

// Explicit simulated user inputs belong only to a reference recipe. A live
// mission never invokes this helper or presses a player's button for them.
export function referenceInputPlayer(value: unknown, parts: readonly Part[], maxTick = MAX_RUN_TICKS) {
  const events = missionInputEvents(value, parts, maxTick);
  if (!events) throw Error('Invalid reference input events');
  let next = 0;
  return (live: Body[], completedTick: number) => {
    while (events[next]?.tick === completedTick) {
      if (!applySwitchEvent(live, events[next++])) throw Error('Invalid reference input target');
    }
  };
}
