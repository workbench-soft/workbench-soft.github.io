import type { SignalMemory } from '../machine-stateful-signals.ts';
import { isStatefulSignal } from '../machine-stateful-kinds.ts';
import { PARTS, type Body } from '../machine.ts';

export type StatefulRun = { tick: number; memory: Map<string, SignalMemory> };
const runs = new WeakMap<Body[], StatefulRun>();

export function spatialStatefulRun(items: Body[]): StatefulRun {
  let run = runs.get(items);
  if (!run) {
    run = { tick: 0, memory: new Map() };
    runs.set(items, run);
  }
  return run;
}

export function restoreSpatialStatefulRun(items: Body[], run: StatefulRun) {
  runs.set(items, run);
}

export function spatialStatefulParts(items: Body[]) {
  return items
    .filter(({ kind }) => isStatefulSignal(PARTS[kind].signal) && PARTS[kind].signal !== 'clock')
    .toSorted((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}
