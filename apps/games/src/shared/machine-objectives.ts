import type { Body, Kind, Part } from './machine.ts';
import type { Goal, Level } from './machine-level-types.ts';
import { deliveryTolerance, validGoalTolerance } from './machine-goal-tolerances.ts';
import { hasPhysicsEvidence } from './machine-physics-events.ts';
import { hasSignal, wasSignalActive } from './machine-signal-graph.ts';
import { contactedRouteIds } from './machine-route-identity.ts';
import { drivenThrough, drivenThroughIds } from './machine-transmission-evidence.ts';
import { bindGoalEvidence, bindRouteIds, resolveEvidenceRoles } from './machine-evidence-roles.ts';
import { getLevel } from './machine-levels.ts';
import { genreGoalMet } from './machine-genre-goals.ts';
import { holeReached, terrainGoalReady } from './machine-hole-goal.ts';
import { deliveryCheck, rememberDeliveryChecks, type DeliveryCheck } from './machine-delivery-checks.ts';

type Contacted = (id: string, kind: Kind | readonly Kind[]) => boolean;
const progress = new WeakMap<Part[], Set<number>>();

function matches(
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

export function reached(index: number, parts: Part[], contacted: Contacted = () => false): boolean {
  const level = getLevel(index);
  return !!level && evaluateLevelGoals(level, parts, contacted);
}

export function evaluateLevelGoals(level: Level, parts: Part[], contacted: Contacted = () => false): boolean {
  const accumulate = level.completion === 'accumulate';
  // Only actual simulation arrays can accumulate a win; blueprint previews are pure.
  if (accumulate && !parts.every((part) => 'vx' in part)) return false;
  const roles = level.evidenceRoles === undefined ? undefined : resolveEvidenceRoles(level, parts);
  const done = (accumulate && progress.get(parts)) || new Set<number>();
  if (level.evidenceRoles !== undefined && !roles) {
    progress.delete(parts);
    rememberDeliveryChecks(parts, []);
    return false;
  }
  const checks: DeliveryCheck[] = [];
  for (const [i, goal] of level.goals.entries()) {
    const check = deliveryCheck(goal, parts, i);
    if (check) checks.push(check);
    const evidence = goal.evidence && bindGoalEvidence(goal.evidence, roles);
    if (goal.evidence !== undefined && (!evidence || !hasPhysicsEvidence(parts as Body[], evidence))) {
      // A later forbidden event or truncated trace invalidates even a previously accumulated goal.
      done.delete(i);
      continue;
    }
    const settled = goal.kind !== 'hole' || holeReached(goal, i, parts);
    if (!terrainGoalReady(level, parts, goal)) done.delete(i);
    else if (settled && matches(goal, parts, contacted, roles, check)) done.add(i);
  }
  progress.set(parts, done);
  rememberDeliveryChecks(parts, checks);
  return done.size === level.goals.length;
}

export function completedGoals(parts: Part[]): number[] {
  return [...(progress.get(parts) ?? [])];
}
