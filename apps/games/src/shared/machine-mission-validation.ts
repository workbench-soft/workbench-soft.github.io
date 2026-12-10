import { isPart, LIMIT, PARTS, WORLD, type Part } from './machine.ts';
import type { Authored } from './machine-puzzle-builder.ts';
import type { Goal } from './machine-level-types.ts';
import { resolveEvidenceRoles, validEvidenceRoles } from './machine-evidence-roles.ts';
import { validMissionConnection } from './machine-mission-connections.ts';
import { validGoalTolerance } from './machine-goal-tolerances.ts';
import { validRouteIds } from './machine-route-identity.ts';
import { isGoalEvidence } from './machine-goal-evidence.ts';
import { missionInputEvents } from './machine-input-validation.ts';
import { worldConditionsIssue } from './machine-world-conditions.ts';
import { terrainIssue } from './machine-terrain-validation.ts';
import { genreGoalIssue, isGenreGoalKind } from './machine-genre-goal-types.ts';

const bounded = (n: unknown) => typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= LIMIT;
const coordinate = (n: unknown) => typeof n === 'number' && Number.isFinite(n) && Math.abs(n) <= WORLD;

function goalIssue(goal: Goal, ids: Set<string>, known: Set<string>, roles: Set<string>): string | undefined {
  if (!validGoalTolerance(goal)) return 'invalid goal tolerance';
  if (!ids.has(goal.id)) return 'unknown goal part ' + goal.id;
  if (!coordinate(goal.x) || !coordinate(goal.y)) return 'invalid goal coordinates';
  if (!['deliver', 'topple', 'spin', 'stop', 'hole'].includes(goal.kind) && !isGenreGoalKind(goal.kind))
    return 'invalid goal kind';
  const genre = genreGoalIssue(goal);
  if (genre) return genre;
  if (goal.kind === 'spin' && (!Number.isFinite(goal.spin) || goal.spin === 0)) return 'invalid spin threshold';
  if (goal.maxSpeed !== undefined && (!Number.isFinite(goal.maxSpeed) || goal.maxSpeed < 0)) return 'invalid speed';
  if (goal.motion !== undefined && goal.motion !== 'up') return 'invalid motion';
  if (goal.via !== undefined) {
    const kinds = typeof goal.via === 'string' ? [goal.via] : goal.via;
    if (!kinds.length || kinds.some((kind) => !Object.hasOwn(PARTS, kind))) return 'unknown required mechanism';
  }
  if (goal.viaIds !== undefined) {
    if (!validRouteIds(goal.viaIds)) return 'invalid route IDs';
    if (goal.viaIds.some((id) => id === goal.id || (!ids.has(id) && !roles.has(id))))
      return 'unknown locked route endpoint';
  }
  const evidence = goal.evidence;
  if (evidence !== undefined) {
    if (!isGoalEvidence(evidence)) return 'invalid goal evidence';
    const routes = evidence.sequence === undefined ? evidence.alternatives : [evidence.sequence];
    for (const rule of [...routes.flat(), ...(evidence.forbidden ?? [])]) {
      for (const id of [rule.sourceId, rule.targetId]) {
        if (roles.has(id) || ids.has(id)) continue;
        if (!known.has(id)) return 'unknown evidence endpoint';
        return 'evidence endpoint requires a locked part';
      }
    }
  }
  return undefined;
}

function collect(parts: Part[], ids: Set<string>, prefix: string): string | undefined {
  for (const part of parts) {
    if (!isPart(part) || ids.has(part.id) || !part.id.startsWith(prefix))
      return 'invalid or duplicate ' + prefix + ' ID';
    ids.add(part.id);
  }
  return undefined;
}

// Structural validation is shared by authored references and generated candidates.
// Physical verification still uses the authoritative solver independently.
export function missionIssue(puzzle: Authored): string | undefined {
  const { level, solution, solutionWires = [] } = puzzle;
  if (!level.title.trim() || !level.description.trim()) return 'missing mission text';
  if (!bounded(level.budget) || level.parts.length + solution.length > LIMIT) return 'invalid part budget';
  if (!level.goals.length || level.goals.length > LIMIT) return 'invalid goals';
  if (level.completion !== undefined && level.completion !== 'accumulate') return 'invalid completion policy';
  const worldIssue = worldConditionsIssue(level);
  if (worldIssue) return worldIssue;
  for (const limit of [level.wires, level.transmissions, level.ropes, level.springs, level.welds, level.hoses]) {
    if (limit !== undefined && !bounded(limit)) return 'invalid connection budget';
  }
  const ids = new Set<string>();
  const initialIssue = collect(level.parts, ids, 'challenge-');
  if (initialIssue) return initialIssue;
  const known = new Set(ids);
  const solutionIssue = collect(solution, known, 'solution-');
  if (solutionIssue) return solutionIssue;
  if (solution.length > level.budget) return 'reference solution exceeds part budget';
  const inventory = level.inventory ?? {};
  for (const [kind, count] of Object.entries(inventory)) {
    if (!Object.hasOwn(PARTS, kind) || !bounded(count)) return 'invalid inventory entry';
  }
  if (!validEvidenceRoles(level)) return 'invalid evidence roles';
  if (!resolveEvidenceRoles(level, [...level.parts, ...solution])) return 'missing or ambiguous reference role';
  const roles = new Set((level.evidenceRoles ?? []).map((role) => role.id));
  const terrain = terrainIssue(level);
  if (terrain) return terrain;
  for (const zone of level.zones ?? []) roles.add(zone.id);
  for (const goal of level.goals) {
    const issue = goalIssue(goal, ids, known, roles);
    if (issue) return issue;
  }
  if (solutionWires.length > LIMIT) return 'too many reference connections';
  const referenceParts = [...level.parts, ...solution];
  if (!missionInputEvents(puzzle.solutionEvents, referenceParts)) return 'invalid reference input events';
  for (const wire of solutionWires) {
    if (!validMissionConnection(wire, referenceParts)) return 'invalid reference connection';
  }
  return undefined;
}
