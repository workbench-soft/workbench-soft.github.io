import type { EvidenceRole } from './machine-evidence-roles.ts';

// A unique kind binds unambiguously anywhere in the workshop. Only repeated
// kinds need disjoint placement regions to distinguish their logical roles.
export function v2EvidenceRoles(roles: readonly EvidenceRole[]): EvidenceRole[] {
  return roles.map((role) =>
    roles.filter((other) => other.kind === role.kind).length === 1 ? { id: role.id, kind: role.kind } : { ...role },
  );
}
