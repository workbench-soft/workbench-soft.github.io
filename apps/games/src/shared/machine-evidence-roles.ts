import { PARTS, WORLD, type Kind, type Part } from './machine.ts';
import type { Level } from './machine-level-types.ts';
import { isGoalEvidence, type EventPattern, type GoalEvidence } from './machine-goal-evidence.ts';
import { validRouteIds } from './machine-route-identity.ts';
import { inRoleZone, rolePlacements, validRoleZone, zonesOverlap, type RoleZone } from './machine-role-placement.ts';

export type EvidenceRole = Readonly<{ id: string; kind: Kind; zone?: RoleZone }>;
export const EVIDENCE_ROLE_LIMIT = 16;
const roleId = (id: unknown): id is string => typeof id === 'string' && /^role-[a-zA-Z0-9-]{1,43}$/.test(id);

// Unzoned roles retain the original unique-kind contract; zones bind by initial placement.
export function validEvidenceRoles(level: Level): boolean {
  const roles = level.evidenceRoles;
  if (roles === undefined) return true;
  if (!Array.isArray(roles) || !roles.length || roles.length > EVIDENCE_ROLE_LIMIT) return false;
  const ids = new Set<string>();
  const groups = new Map<Kind, EvidenceRole[]>();
  for (const role of roles as readonly EvidenceRole[]) {
    if (!role || !roleId(role.id) || ids.has(role.id) || typeof role.kind !== 'string') return false;
    if (!Object.hasOwn(PARTS, role.kind)) return false;
    if (role.zone !== undefined && !validRoleZone(role.zone, WORLD)) return false;
    const group = groups.get(role.kind) ?? [];
    if (group.some((other) => !other.zone || !role.zone || zonesOverlap(other.zone, role.zone))) return false;
    group.push(role);
    groups.set(role.kind, group);
    ids.add(role.id);
  }
  return [...groups].every(([kind, group]) => level.inventory?.[kind] === group.length);
}

export function resolveEvidenceRoles(level: Level, parts: readonly Part[]): Map<string, string> | undefined {
  if (!validEvidenceRoles(level)) return;
  const resolved = new Map<string, string>();
  const placed = level.evidenceRoles?.some((role) => role.zone) ? rolePlacements(parts) : parts;
  if (!placed) return;
  const assigned = new Set<string>();
  for (const role of level.evidenceRoles ?? []) {
    const zone = role.zone;
    const matches = placed.filter(
      (part) => part.kind === role.kind && !part.id.startsWith('challenge-') && (!zone || inRoleZone(part, zone)),
    );
    if (matches.length !== 1 || parts.filter((part) => part.id === matches[0].id).length !== 1) return;
    const id = matches[0].id;
    if (assigned.has(id) || !parts.some((part) => part.id === id && part.kind === role.kind)) return;
    assigned.add(id);
    resolved.set(role.id, id);
  }
  return resolved;
}

export function bindGoalEvidence(rule: GoalEvidence, roles?: ReadonlyMap<string, string>): GoalEvidence | undefined {
  if (!isGoalEvidence(rule)) return;
  const routes = rule.sequence === undefined ? rule.alternatives : [rule.sequence];
  const patterns = [...routes.flat(), ...(rule.forbidden ?? [])];
  if (patterns.some((p) => [p.sourceId, p.targetId].some((id) => roleId(id) && !roles?.has(id)))) return;
  if (!roles?.size) return rule;
  const bind = (p: EventPattern): EventPattern => ({
    ...p,
    sourceId: roles.get(p.sourceId) ?? p.sourceId,
    targetId: roles.get(p.targetId) ?? p.targetId,
  });
  const forbidden = rule.forbidden?.map(bind);
  const result: GoalEvidence =
    rule.sequence === undefined
      ? { schemaVersion: 1, alternatives: rule.alternatives.map((route) => route.map(bind)), forbidden }
      : { schemaVersion: 1, sequence: rule.sequence.map(bind), forbidden };
  return isGoalEvidence(result) ? result : undefined;
}

export function bindRouteIds(ids: unknown, roles?: ReadonlyMap<string, string>): readonly string[] | undefined {
  if (!validRouteIds(ids)) return;
  if (ids.some((id) => roleId(id) && !roles?.has(id))) return;
  return roles ? ids.map((id) => roles.get(id) ?? id) : ids;
}
