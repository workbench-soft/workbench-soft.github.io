import type { Goal } from './machine-level-types.ts';

export type GoalTolerance = Readonly<{
  x: number;
  y: number;
}>;

export const DEFAULT_DELIVERY_TOLERANCE: GoalTolerance = Object.freeze({ x: 45, y: 28 });

export function validGoalTolerance(goal: Goal): boolean {
  const value = goal.tolerance;
  if (value === undefined) return true;
  return (
    goal.kind === 'deliver' &&
    !!value &&
    typeof value === 'object' &&
    Number.isFinite(value.x) &&
    Number.isFinite(value.y) &&
    value.x > 0 &&
    value.x <= 240 &&
    value.y > 0 &&
    value.y <= 240
  );
}

export function deliveryTolerance(goal: Goal): GoalTolerance {
  return goal.tolerance ?? DEFAULT_DELIVERY_TOLERANCE;
}
