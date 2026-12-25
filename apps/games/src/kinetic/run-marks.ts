import type { FireMark } from '../shared/machine-fire-state.ts';
import { PARTS } from '../shared/machine.ts';
import type { EditorState } from './state.ts';

export type Puff = { x: number; y: number; z?: number; r: number; at: number };
type RunMarks = { marks: Map<string, FireMark>; lit: Map<string, number>; puffs: Puff[]; air: Set<string> };

const runs = new WeakMap<EditorState, RunMarks>();

function marksOf(s: EditorState) {
  let run = runs.get(s);
  if (!run) runs.set(s, (run = { marks: new Map(), lit: new Map(), puffs: [], air: new Set() }));
  return run;
}

/** Fire marks from the latest frame. Broken parts leave the scene with a puff until the run resets. */
export function applyRunMarks(s: EditorState, marks: readonly (readonly [string, FireMark])[] = []) {
  const run = marksOf(s);
  const now = performance.now();
  const before = run.marks;
  run.marks = new Map(marks);
  for (const id of run.lit.keys()) if (!run.marks.has(id)) run.lit.delete(id);
  for (const [id, mark] of run.marks) {
    if (mark === 'burning' && !run.lit.has(id)) run.lit.set(id, now);
    if (mark !== 'broken') continue;
    const part = s.current.get(id);
    if (part && before.get(id) !== 'broken') {
      const spec = PARTS[part.kind];
      const r = spec.fire?.role === 'charge' ? spec.fire.radius / 3 : Math.max(spec.w, spec.h) / 2;
      run.puffs.push({ x: part.x, y: part.y, z: part.z, r, at: now });
    }
    s.current.delete(id);
    s.targets.delete(id);
  }
}

/** G09 air parts blowing in the latest frame. */
export function applyRunAir(s: EditorState, ids: readonly string[] = []) {
  marksOf(s).air = new Set(ids);
}

/** Whether a bellows puffs in the frame a run shows; edit mode shows none. */
export const runBlowing = (s: EditorState, id: string) => s.phase !== 'edit' && !!runs.get(s)?.air.has(id);

/** The fire mark of a part while a run shows; edit mode draws parts as built. */
export function runMark(s: EditorState, id: string): FireMark | undefined {
  return s.phase === 'edit' ? undefined : runs.get(s)?.marks.get(id);
}

const WHOLE: ReadonlySet<string> = new Set();
/** Blocks of mission walls that blasts broke in the run on screen; edit mode shows the walls whole. */
export function brokenWalls(s: { phase?: EditorState['phase'] }): ReadonlySet<string> {
  const marks = s.phase === 'edit' ? undefined : runs.get(s as EditorState)?.marks;
  if (!marks) return WHOLE;
  const blocks = [...marks].filter(([id, mark]) => mark === 'broken' && id.includes('#')).map(([id]) => id);
  return blocks.length ? new Set(blocks) : WHOLE;
}

/** Milliseconds since this client first saw the part burning. */
export const burningFor = (s: EditorState, id: string, now: number) => now - (runs.get(s)?.lit.get(id) ?? now);

/** Puffs younger than `life` ms; older ones drop out. */
export function livePuffs(s: EditorState, now: number, life: number): Puff[] {
  const run = runs.get(s);
  if (!run) return [];
  run.puffs = run.puffs.filter((puff) => now - puff.at < life);
  return run.puffs;
}
