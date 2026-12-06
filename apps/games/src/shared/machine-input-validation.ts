import type { Part } from './machine.ts';
import { decodeSwitchEvents, validSwitchTarget } from './machine-run-switch-events.ts';
import { MAX_RUN_TICKS } from './machine-checkpoint.ts';

// Validate input recipes without importing the reference playback implementation.
export function missionInputEvents(value: unknown, parts: readonly Part[], maxTick = MAX_RUN_TICKS) {
  const events = decodeSwitchEvents(value, maxTick);
  if (
    !events ||
    events.some(
      (event) =>
        !validSwitchTarget(
          parts.find((part) => part.id === event.partId),
          event.on,
        ),
    )
  )
    return;
  return events;
}
