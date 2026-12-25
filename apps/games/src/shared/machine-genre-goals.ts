import { WORLD, type Body, type Kind, type Part } from './machine.ts';
import type { Goal } from './machine-level-types.ts';
import { deliveryTolerance } from './machine-goal-tolerances.ts';
import { shapedSpec } from './machine-part-shape.ts';
import { hasState, runTick, type PartState } from './machine-part-state.ts';
import { isGenreGoalKind } from './machine-genre-goal-types.ts';

type Contacted = (id: string, kind: Kind | readonly Kind[]) => boolean;
type Run = readonly Part[];
const holds = new WeakMap<Run, Map<Goal, number>>();
// Defaults that keep a guard goal from passing on the first tick.
const PROTECT_TICKS = 300;
const BALANCE_TICKS = 120;
const LEVEL = Math.sin((5 * Math.PI) / 180);

const any = (items: Run, id: string, states: readonly PartState[]) => states.some((s) => hasState(items, id, s));

function inside(container: Part, body: Part): boolean {
  const spec = shapedSpec(container);
  const dx = body.x - container.x;
  const dy = body.y - container.y;
  const c = Math.cos(container.a);
  const s = Math.sin(container.a);
  return Math.abs(dx * c + dy * s) <= spec.w / 2 && Math.abs(-dx * s + dy * c) <= spec.h / 2;
}

function fillCount(items: Run, goal: Goal): number {
  const container = items.find((part) => part.id === goal.id);
  if (!container) return 0;
  const kinds = goal.via === undefined ? undefined : typeof goal.via === 'string' ? [goal.via] : goal.via;
  return items.filter(
    (part) =>
      part.id !== goal.id &&
      !shapedSpec(part).fixed &&
      (!kinds || kinds.includes(part.kind)) &&
      inside(container, part),
  ).length;
}

/** The goal's condition on this tick, before hold and delay. */
function condition(goal: Goal, items: Run, contacted: Contacted): boolean {
  const id = goal.id;
  const p = items.find((part) => part.id === id) as Partial<Body> | undefined;
  switch (goal.kind) {
    case 'light':
      return any(items, id, ['lit', 'burning']);
    case 'pop':
      return hasState(items, id, 'popped');
    case 'explode':
      return hasState(items, id, 'exploded');
    case 'break':
      return hasState(items, id, 'broken');
    case 'cut':
      return hasState(items, id, 'cut');
    case 'hit':
      return hasState(items, id, 'hit') || (goal.via !== undefined && contacted(id, goal.via));
    case 'state':
      return goal.state !== undefined && hasState(items, id, goal.state);
    case 'protect':
      return !!p && !hasState(items, id, goal.state ?? 'broken');
    case 'removed':
      return !p || hasState(items, id, 'gone') || Math.abs(p.x ?? 0) > WORLD || Math.abs(p.y ?? 0) > WORLD;
    case 'fill':
      return fillCount(items, goal) >= (goal.count ?? 1);
    case 'launch':
      return !!p && (p.y ?? Infinity) <= goal.y;
    case 'reach': {
      const tolerance = deliveryTolerance(goal);
      const deep = goal.z === undefined || Math.abs((p?.z ?? 0) - goal.z) <= tolerance.x;
      return (
        !!p && deep && Math.abs((p.x ?? 0) - goal.x) <= tolerance.x && Math.abs((p.y ?? 0) - goal.y) <= tolerance.y
      );
    }
    case 'balance':
      return !!p && Math.abs(Math.sin(p.a ?? 0)) <= LEVEL && Math.abs(p.spin ?? 0) < 0.2;
    default:
      return false;
  }
}

const holdTicks = (goal: Goal) => goal.holdTicks ?? (goal.kind === 'balance' ? BALANCE_TICKS : 0);
const afterTicks = (goal: Goal) => goal.afterTicks ?? (goal.kind === 'protect' ? PROTECT_TICKS : 0);

/** Evaluates a G14 goal on the current tick; undefined for other goal kinds. */
export function genreGoalMet(goal: Goal, items: Run, contacted: Contacted = () => false): boolean | undefined {
  if (!isGenreGoalKind(goal.kind)) return undefined;
  const tick = runTick(items);
  let since = holds.get(items);
  if (!since) holds.set(items, (since = new Map()));
  if (!condition(goal, items, contacted)) {
    since.delete(goal);
    return false;
  }
  if (!since.has(goal)) since.set(goal, tick);
  return tick >= afterTicks(goal) && tick - since.get(goal)! >= holdTicks(goal);
}
