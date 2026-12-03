import type { Body } from '../src/shared/machine.ts';
import type { RunSwitchEvent } from '../src/shared/machine-run-switch-events.ts';

// Lifetime follows the live body array. Reset creates a new run automatically.
const journals = new WeakMap<Body[], readonly RunSwitchEvent[]>();

export function runSwitchEvents(live: Body[]): readonly RunSwitchEvent[] {
  return journals.get(live) ?? [];
}

export function restoreSwitchEvents(live: Body[], events: readonly RunSwitchEvent[]) {
  journals.set(live, [...events]);
}
