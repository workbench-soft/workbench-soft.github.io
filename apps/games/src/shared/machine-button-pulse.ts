import type { Body } from './machine.ts';

export const BUTTON_PULSE_TICKS = 6;
const pulses = new WeakMap<Body[], Map<string, number>>();

// Presses arrive through the authoritative tick-boundary command journal.
// A repeat starts a fresh six-sample pulse; no release event is required.
export function pressPulseButton(items: Body[], id: string) {
  let remaining = pulses.get(items);
  if (!remaining) {
    remaining = new Map();
    pulses.set(items, remaining);
  }
  remaining.set(id, BUTTON_PULSE_TICKS);
}

export function samplePulseButton(items: Body[], id: string): boolean {
  const remaining = pulses.get(items);
  const ticks = remaining?.get(id) ?? 0;
  if (ticks > 1) remaining!.set(id, ticks - 1);
  else remaining?.delete(id);
  return ticks > 0;
}
