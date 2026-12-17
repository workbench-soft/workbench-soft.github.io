import type { Kind, Part } from './machine.ts';
import type { Goal } from './machine-level-types.ts';
import { deliveryTolerance, validGoalTolerance } from './machine-goal-tolerances.ts';
import { distinctRouteContacts } from './machine-route-identity.ts';

export type DeliveryCheck = Readonly<{
  index: number;
  kind: Kind;
  contacted: number;
  required: number;
  receiver: boolean;
}>;

const checksByRun = new WeakMap<Part[], DeliveryCheck[]>();

/** Repeating a delivery kind requires distinct components, without placement zones. */
export function deliveryCheck(goal: Goal, parts: Part[], index: number): DeliveryCheck | undefined {
  const route = goal.via;
  if (goal.kind !== 'deliver' || !route || typeof route === 'string' || route.length < 2) return;
  const kind = route[0];
  if (!route.every((item) => item === kind) || !validGoalTolerance(goal)) return;
  const target = parts.find((part) => part.id === goal.id);
  const tolerance = deliveryTolerance(goal);
  return {
    index,
    kind,
    contacted: Math.min(route.length, distinctRouteContacts(parts, goal.id, kind)),
    required: route.length,
    receiver: !!target && Math.abs(target.x - goal.x) <= tolerance.x && Math.abs(target.y - goal.y) <= tolerance.y,
  };
}

export function rememberDeliveryChecks(parts: Part[], checks: DeliveryCheck[]) {
  if (checks.length) checksByRun.set(parts, checks);
  else checksByRun.delete(parts);
}

export function deliveryChecks(parts: Part[]): readonly DeliveryCheck[] | undefined {
  return checksByRun.get(parts);
}
