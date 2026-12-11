import type { Part } from './machine.ts';
import { physicsTraces } from './machine-physics-trace-state.ts';

/**
 * Runtime states that W18 part families report and goals read. A family marks
 * a state in the tick it happens; deterministic replay rebuilds the record.
 */
export const PART_STATES = [
  'burning',
  'lit',
  'popped',
  'broken',
  'exploded',
  'cut',
  'on',
  'launched',
  'hit',
  'gone',
  'out',
] as const;
export type PartState = (typeof PART_STATES)[number];
export const isPartState = (value: unknown): value is PartState => PART_STATES.includes(value as PartState);

type Run = readonly Part[];
type Record = Map<string, Map<PartState, number>>;
const records = new WeakMap<Run, Record>();

/** Fixed tick of the run, from its physics trace; 0 before the first step. */
export const runTick = (items: Run): number => physicsTraces.get(items as never)?.tick ?? 0;

/** Marks `id` in `state`; the first tick stays, so `stateSince` reports the onset. */
export function markState(items: Run, id: string, state: PartState) {
  let record = records.get(items);
  if (!record) {
    record = new Map();
    records.set(items, record);
  }
  let states = record.get(id);
  if (!states) {
    states = new Map();
    record.set(id, states);
  }
  if (!states.has(state)) states.set(state, runTick(items));
}

/** Ends a state that can stop, such as a candle blown out or a lamp switched off. */
export function clearState(items: Run, id: string, state: PartState) {
  records.get(items)?.get(id)?.delete(state);
}

export function stateSince(items: Run, id: string, state: PartState): number | undefined {
  return records.get(items)?.get(id)?.get(state);
}

export const hasState = (items: Run, id: string, state: PartState) => stateSince(items, id, state) !== undefined;

/** Every state of a part, for the inspector and tests. */
export function partStates(items: Run, id: string): PartState[] {
  return [...(records.get(items)?.get(id)?.keys() ?? [])];
}
