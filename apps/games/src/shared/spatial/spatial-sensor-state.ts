import { signalState } from '../machine-signal-graph.ts';
import type { Body } from '../machine.ts';

const kept = new WeakMap<Body[], ReturnType<typeof signalState>>();
const sortedIds = (items: Body[]) => items.map((part) => part.id).toSorted();

export function spatialSensorState(items: Body[]) {
  const state = kept.get(items) ?? signalState(items);
  kept.set(items, state);
  return state;
}

/** Active and historical signals belong to the run, not Rapier's solver bytes. */
export function captureSensorFlags(items: Body[]): Uint8Array {
  const state = kept.get(items);
  return Uint8Array.from(sortedIds(items), (id) => {
    return (state?.active.has(id) ? 1 : 0) | (state?.history.has(id) ? 2 : 0);
  });
}

/** Restore into the same sets that observers already hold, including clearing future activations. */
export function restoreSensorFlags(items: Body[], flags: Uint8Array) {
  if (flags.length !== items.length || flags.some((flag) => flag !== 0 && flag !== 2 && flag !== 3)) {
    throw Error('Invalid spatial sensor snapshot');
  }
  if (!kept.has(items) && !flags.some(Boolean)) return;
  const { active, history } = spatialSensorState(items);
  active.clear();
  history.clear();
  sortedIds(items).forEach((id, i) => {
    if (flags[i] & 1) active.add(id);
    if (flags[i] & 2) history.add(id);
  });
}
