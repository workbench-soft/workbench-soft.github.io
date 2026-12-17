import type { Body, Part } from './machine.ts';
import type { Level } from './machine-level-types.ts';
import { hasPhysicsEvidence } from './machine-physics-events.ts';
import { bindGoalEvidence, resolveEvidenceRoles } from './machine-evidence-roles.ts';
import { getLevel } from './machine-levels.ts';
import { holeReached, terrainGoalReady } from './machine-hole-goal.ts';
import { deliveryCheck, rememberDeliveryChecks, type DeliveryCheck } from './machine-delivery-checks.ts';
import { matchGoal, type Contacted } from './machine-objective-match.ts';

const progress = new WeakMap<Part[], Set<number>>();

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
    else if (settled && matchGoal(goal, parts, contacted, roles, check)) done.add(i);
  }
  progress.set(parts, done);
  rememberDeliveryChecks(parts, checks);
  return done.size === level.goals.length;
}

export function completedGoals(parts: Part[]): number[] {
  return [...(progress.get(parts) ?? [])];
}
