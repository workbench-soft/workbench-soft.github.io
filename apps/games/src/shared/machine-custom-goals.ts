import { PARTS, WORLD, type Blueprint, type Part } from './machine.ts';
import type { Goal } from './machine-level-types.ts';
import { isMissionRecord } from './machine-custom-canonical.ts';

export const CUSTOM_EXTRA_GOAL_LIMIT = 3;
export const CUSTOM_DELIVERY_SPEED = 35;
export type CustomExtraGoal =
  | { kind: 'deliver'; partId: string; x: number; y: number }
  | { kind: 'topple'; partId: string };

const upright = (part: Part) => Math.abs(Math.sin(part.a)) <= 0.8;
const payload = (part: Part) => !PARTS[part.kind].fixed && PARTS[part.kind].category === 'Payload';
const inWorld = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && Math.abs(value) <= WORLD;

export function deliverGoal(id: string, x: number, y: number): Goal {
  return { id, kind: 'deliver', x, y, maxSpeed: CUSTOM_DELIVERY_SPEED };
}

function issue(goal: CustomExtraGoal, part: Part | undefined) {
  if (!part || PARTS[part.kind].fixed) return 'Choose a different loose starting part for each objective.';
  if (goal.kind === 'deliver') {
    if (!payload(part)) return 'Choose a loose payload for each delivery objective.';
    if (!inWorld(goal.x) || !inWorld(goal.y)) return 'Enter a destination within the workshop bounds.';
  } else if (goal.kind !== 'topple') return 'Choose a supported objective.';
  else if (!upright(part)) return 'Choose an upright part to topple.';
}

// Additional objectives use locked starting parts, never the player's added parts.
export function customExtraGoalIds(design: Blueprint, primaryId: string, extras: readonly CustomExtraGoal[] = []) {
  if (!Array.isArray(extras) || extras.length > CUSTOM_EXTRA_GOAL_LIMIT)
    throw Error('Choose at most three additional objectives.');
  const ids = new Set([primaryId]);
  for (const goal of extras) {
    const part = design.parts.find((candidate) => candidate.id === goal.partId);
    const problem = ids.has(goal.partId)
      ? 'Choose a different loose starting part for each objective.'
      : issue(goal, part);
    if (problem) throw Error(problem);
    ids.add(goal.partId);
  }
  return [...ids].slice(1);
}

export function customExtraGoals(
  design: Blueprint,
  ids: ReadonlyMap<string, string>,
  extras?: readonly CustomExtraGoal[],
) {
  return (extras ?? []).map((goal): Goal => {
    const id = ids.get(goal.partId);
    const part = design.parts.find((candidate) => candidate.id === goal.partId);
    if (!id || !part) throw Error('A starting part is missing from the captured workshop.');
    return goal.kind === 'deliver' ? deliverGoal(id, goal.x, goal.y) : { id, kind: 'topple', x: part.x, y: part.y };
  });
}

// Recover editor options from canonical goals; the caller re-creates and compares the draft.
export function extraGoalsFromLevel(goals: readonly unknown[]): CustomExtraGoal[] | undefined {
  const extras = goals.slice(1).map((goal): CustomExtraGoal => {
    if (!isMissionRecord(goal) || typeof goal.id !== 'string') throw Error('Invalid objective.');
    if (goal.kind === 'deliver' && inWorld(goal.x) && inWorld(goal.y))
      return { kind: 'deliver', partId: goal.id, x: goal.x, y: goal.y };
    if (goal.kind === 'topple') return { kind: 'topple', partId: goal.id };
    throw Error('Invalid objective.');
  });
  return extras.length ? extras : undefined;
}

// Strict public projection and decoding for player files and server replays.
export function playerGoal(goal: Goal): Goal {
  const { id, kind, x, y } = goal;
  return kind === 'deliver' ? deliverGoal(id, x, y) : { id, kind, x, y };
}

export function decodePlayerGoals(value: unknown, parts: readonly Part[]): Goal[] {
  if (!Array.isArray(value) || value.length < 1 || value.length > CUSTOM_EXTRA_GOAL_LIMIT + 1)
    throw Error('Invalid objectives.');
  const seen = new Set<string>();
  return value.map((goal, index): Goal => {
    if (!isMissionRecord(goal) || typeof goal.id !== 'string' || seen.has(goal.id)) throw Error('Invalid objectives.');
    seen.add(goal.id);
    const part = parts.find((candidate) => candidate.id === goal.id);
    if (!part || !inWorld(goal.x) || !inWorld(goal.y)) throw Error('Invalid objectives.');
    if (goal.kind === 'deliver' && goal.maxSpeed === CUSTOM_DELIVERY_SPEED && payload(part))
      return deliverGoal(goal.id, goal.x, goal.y);
    const topple = goal.kind === 'topple' && index > 0 && !PARTS[part.kind].fixed && upright(part);
    if (topple && goal.x === part.x && goal.y === part.y) return { id: goal.id, kind: 'topple', x: goal.x, y: goal.y };
    throw Error('Invalid objectives.');
  });
}
