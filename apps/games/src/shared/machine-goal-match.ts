import type { Body, Kind, Part } from './machine.ts';
import type { Goal } from './machine-level-types.ts';
import { deliveryTolerance, validGoalTolerance } from './machine-goal-tolerances.ts';
import { hasSignal, wasSignalActive } from './machine-signal-graph.ts';
import { contactedRouteIds } from './machine-route-identity.ts';
import { drivenThrough, drivenThroughIds } from './machine-transmission-evidence.ts';
import { bindRouteIds } from './machine-evidence-roles.ts';
import { genreGoalMet } from './machine-genre-goals.ts';
import type { DeliveryCheck } from './machine-delivery-checks.ts';

export type Contacted = (id: string, kind: Kind | readonly Kind[]) => boolean;

export function matchesGoal(
  goal: Goal,
  parts: Part[],
  contacted: Contacted,
  roles?: ReadonlyMap<string, string>,
  check?: DeliveryCheck,
) {
  if (!validGoalTolerance(goal)) return false;
  const genre = genreGoalMet(goal, parts, contacted);
  if (genre !== undefined) return genre;
  const p = parts.find((part) => part.id === goal.id);
  if (
    !p ||
    (goal.via &&
      !(goal.kind === 'spin'
        ? drivenThrough(parts as Body[], goal.id, goal.via)
        : check
          ? check.contacted === check.required
          : contacted(goal.id, goal.via)))
  )
    return false;
  if (goal.viaIds !== undefined) {
    const live = parts as Body[];
    const matchRoute = goal.kind === 'spin' ? drivenThroughIds : contactedRouteIds;
    const route = bindRouteIds(goal.viaIds, roles);
    const matched = route && matchRoute(live, goal.id, route);
    if (!matched) return false;
  }
  const body = p as Partial<Body>;
  if (goal.motion === 'up' && (body.vy === undefined || body.vy >= -20)) return false;
  if (goal.kind === 'hole') return true;
  if (goal.maxSpeed !== undefined && Math.hypot(body.vx ?? Infinity, body.vy ?? Infinity) > goal.maxSpeed) return false;
  if (goal.kind === 'stop')
    return (
      body.spin !== undefined &&
      Math.abs(body.spin) < 0.1 &&
      wasSignalActive(parts as Body[], goal.id) &&
      !hasSignal(parts as Body[], goal.id)
    );
  if (goal.kind === 'spin')
    return (
      goal.spin !== undefined && body.spin !== undefined && body.spin * Math.sign(goal.spin) >= Math.abs(goal.spin)
    );
  if (goal.kind === 'topple') return Math.abs(Math.sin(p.a)) > 0.8;
  if (check) return check.receiver;
  const tolerance = deliveryTolerance(goal);
  return Math.abs(p.x - goal.x) <= tolerance.x && Math.abs(p.y - goal.y) <= tolerance.y;
}
