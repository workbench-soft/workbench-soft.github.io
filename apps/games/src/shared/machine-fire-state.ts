import type { Body } from './machine.ts';
import { clearState, markState } from './machine-part-state.ts';

/**
 * Run state of fire parts. It lives beside the live array, like signal
 * state, so a replay rebuilds it from the same ticks.
 */
export type FireMark = 'burning' | 'spent' | 'broken';
type FireRecord = { lit?: number; spent?: boolean; broken?: boolean };

const runs = new WeakMap<Body[], Map<string, FireRecord>>();

function records(items: Body[]) {
  let map = runs.get(items);
  if (!map) runs.set(items, (map = new Map()));
  return map;
}

function record(items: Body[], id: string) {
  const map = records(items);
  let entry = map.get(id);
  if (!entry) map.set(id, (entry = {}));
  return entry;
}

/** Lights a part once; a spent or broken part stays dark. Returns true when it lit now. */
export function ignite(items: Body[], id: string, tick: number): boolean {
  const entry = record(items, id);
  if (entry.lit !== undefined || entry.spent || entry.broken) return false;
  entry.lit = tick;
  markState(items, id, 'lit');
  markState(items, id, 'burning');
  return true;
}

export function burnOut(items: Body[], id: string) {
  const entry = record(items, id);
  if (entry.lit === undefined) return;
  entry.spent = true;
  clearState(items, id, 'burning');
}

export function breakPart(items: Body[], id: string) {
  const entry = record(items, id);
  entry.broken = true;
  clearState(items, id, 'burning');
  markState(items, id, 'broken');
}

export const litAt = (items: Body[], id: string) => runs.get(items)?.get(id)?.lit;

export function fireMark(items: Body[], id: string): FireMark | undefined {
  const entry = runs.get(items)?.get(id);
  if (!entry) return undefined;
  if (entry.broken) return 'broken';
  if (entry.spent) return 'spent';
  return entry.lit === undefined ? undefined : 'burning';
}

export const isBurning = (items: Body[], id: string) => fireMark(items, id) === 'burning';
export const isBroken = (items: Body[], id: string) => fireMark(items, id) === 'broken';

/** Every marked part in id order, for frames, replay and goals. */
export function fireMarks(items: Body[]): [string, FireMark][] {
  const map = runs.get(items);
  if (!map) return [];
  const marks: [string, FireMark][] = [];
  for (const id of [...map.keys()].toSorted()) {
    const mark = fireMark(items, id);
    if (mark) marks.push([id, mark]);
  }
  return marks;
}

/** Replaces the marks from a frame, so a client draws what the server simulates. */
export function applyFireMarks(items: Body[], marks: readonly (readonly [string, FireMark])[]) {
  const map = records(items);
  map.clear();
  for (const [id, mark] of marks) {
    map.set(id, mark === 'broken' ? { broken: true } : { lit: 0, ...(mark === 'spent' ? { spent: true } : {}) });
  }
}
