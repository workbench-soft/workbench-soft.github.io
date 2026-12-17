import { PARTS, type Body, type Part } from '../machine.ts';
import type { TimerClock, TimerDefinition } from './spatial-timer-clock.ts';

const clocks = new WeakMap<Body[], TimerClock>();

export function spatialTimerClock(items: Body[]): TimerClock {
  let clock = clocks.get(items);
  if (!clock) {
    clock = new Map();
    clocks.set(items, clock);
  }
  return clock;
}

export function timerDefinition(part: Part): TimerDefinition {
  return { id: part.id, durationTicks: part.delayTicks ?? PARTS[part.kind].timerTicks ?? 21 };
}

export function spatialTimerDefinitions(items: Body[]): TimerDefinition[] {
  return items.filter((part) => PARTS[part.kind].signal === 'timer').map(timerDefinition);
}

export function restoreSpatialTimerClock(items: Body[], clock: TimerClock) {
  clocks.set(items, clock);
}

/** The output flag and the restored clock must agree before replacing the live world. */
export function validateTimerFlags(items: Body[], flags: Uint8Array, clock: TimerClock) {
  const sorted = items.toSorted((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  for (const [index, part] of sorted.entries()) {
    if (PARTS[part.kind].signal === 'timer' && (clock.get(part.id) === 0) !== Boolean(flags[index] & 1)) {
      throw Error('Invalid spatial timer output flag');
    }
  }
}
