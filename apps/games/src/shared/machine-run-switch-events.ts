import type { Body, Part } from './machine.ts';
import { pressPulseButton } from './machine-button-pulse.ts';

export const MAX_SWITCH_EVENTS = 256;

// A transition is applied after exactly tick completed physics steps.
// Several transitions at one boundary retain their authoritative order.
export type RunSwitchEvent = Readonly<{ tick: number; partId: string; on: boolean }>;

export function decodeSwitchEvents(value: unknown, completedTick: number): RunSwitchEvent[] | undefined {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > MAX_SWITCH_EVENTS) return;
  const events: RunSwitchEvent[] = [];
  let previous = 0;
  for (const item of value) {
    if (!item || typeof item !== 'object') return;
    const { tick, partId, on } = item as RunSwitchEvent;
    if (
      !Number.isSafeInteger(tick) ||
      tick < previous ||
      tick > completedTick ||
      typeof partId !== 'string' ||
      !/^[a-zA-Z0-9-]{1,48}$/.test(partId) ||
      typeof on !== 'boolean'
    )
      return;
    events.push({ tick, partId, on });
    previous = tick;
  }
  return events;
}

export function validSwitchTarget(part: Part | undefined, on: boolean): boolean {
  return part?.kind === 'manualSwitch' || (part?.kind === 'manualButton' && on);
}

// Set rather than toggle. Only the live simulation changes, not its initial blueprint.
// A pulse button accepts press events only; it releases itself in simulation ticks.
export function applySwitchEvent(live: Body[], event: RunSwitchEvent): boolean {
  const part = live.find((p) => p.id === event.partId);
  if (!part || !validSwitchTarget(part, event.on)) return false;
  if (part.kind === 'manualButton') pressPulseButton(live, part.id);
  else part.switchOn = event.on;
  return true;
}
