import { isPartState, type PartState } from './machine-part-state.ts';
// Same bound as MAX_RUN_TICKS in machine-checkpoint.ts, kept here to avoid an import cycle.
const MAX_RUN_TICKS = 7200;

/** G14 goal kinds; each reads the part-state contract or the target's pose. */
export const GENRE_GOAL_KINDS = [
  'light',
  'pop',
  'explode',
  'fill',
  'reach',
  'launch',
  'hit',
  'protect',
  'balance',
  'break',
  'cut',
  'state',
  'removed',
] as const;
export type GenreGoalKind = (typeof GENRE_GOAL_KINDS)[number];
export const isGenreGoalKind = (kind: unknown): kind is GenreGoalKind =>
  GENRE_GOAL_KINDS.includes(kind as GenreGoalKind);

export type GenreGoalFields = {
  /** `fill`: bodies needed inside the container part. */
  count?: number;
  /** `state` and `protect`: the state the goal reads. */
  state?: PartState;
  /** The condition holds this many fixed ticks in a row before it counts. */
  holdTicks?: number;
  /** The goal counts only from this run tick on. */
  afterTicks?: number;
};

const ticks = (value: unknown) =>
  value === undefined || (typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= MAX_RUN_TICKS);

const BASE_KINDS: readonly string[] = ['deliver', 'topple', 'spin', 'stop', 'hole'];

/** A reason the goal kind or its genre fields are invalid, or undefined. */
export function genreGoalIssue(goal: { kind: string } & GenreGoalFields): string | undefined {
  if (!BASE_KINDS.includes(goal.kind) && !isGenreGoalKind(goal.kind)) return 'invalid goal kind';
  if (
    goal.count !== undefined &&
    (goal.kind !== 'fill' || !Number.isInteger(goal.count) || goal.count < 1 || goal.count > 50)
  )
    return 'invalid goal count';
  if (goal.state !== undefined && (!isPartState(goal.state) || (goal.kind !== 'state' && goal.kind !== 'protect')))
    return 'invalid goal state';
  if (goal.kind === 'state' && goal.state === undefined) return 'missing goal state';
  if (!ticks(goal.holdTicks) || !ticks(goal.afterTicks)) return 'invalid goal ticks';
  if (!isGenreGoalKind(goal.kind) && (goal.holdTicks !== undefined || goal.afterTicks !== undefined))
    return 'goal ticks need a genre goal';
  return undefined;
}
