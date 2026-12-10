import type { Body } from './machine.ts';
import type { Level } from './machine-level-types.ts';

/** Mission-wide physics: gravity in g and air density relative to the workshop default. */
export type WorldConditions = Readonly<{ gravity: number; airDensity: number }>;
type ConditionFields = Pick<Level, 'gravity' | 'airDensity'>;

export const DEFAULT_WORLD: WorldConditions = Object.freeze({ gravity: 1, airDensity: 1 });
export const WORLD_CONDITION_LIMIT = 2;
/** Downward acceleration of one g, in blueprint pixels per second squared. */
export const GRAVITY_PX = 560;

const valid = (value: unknown) =>
  value === undefined ||
  (typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= WORLD_CONDITION_LIMIT);

export function worldConditionsIssue(level: ConditionFields): string | undefined {
  if (!valid(level.gravity)) return 'invalid gravity';
  if (!valid(level.airDensity)) return 'invalid air density';
  return undefined;
}

/** Conditions of a mission; a missing field keeps the default of 1. */
export function worldConditions(level?: ConditionFields): WorldConditions {
  if (!level || (level.gravity === undefined && level.airDensity === undefined)) return DEFAULT_WORLD;
  const issue = worldConditionsIssue(level);
  if (issue) throw Error(issue);
  return Object.freeze({ gravity: level.gravity ?? 1, airDensity: level.airDensity ?? 1 });
}

export const isDefaultWorld = (conditions: WorldConditions) => conditions.gravity === 1 && conditions.airDensity === 1;

const runs = new WeakMap<Body[], WorldConditions>();

/** Binds a mission's conditions to a run before its world is built, as terrain does. */
export function bindWorldConditions(items: Body[], level: ConditionFields | undefined) {
  if (!runs.has(items)) runs.set(items, worldConditions(level));
}

/** The conditions a run was built with. Air flow (G09) and the spatial world read them here. */
export function worldConditionsOf(items: Body[]): WorldConditions {
  return runs.get(items) ?? DEFAULT_WORLD;
}
