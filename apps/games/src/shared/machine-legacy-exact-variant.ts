import type { EvidenceRole } from './machine-evidence-roles.ts';
import type { Kind } from './machine.ts';
import type { Authored } from './machine-puzzle-builder.ts';

// Build a new revision only where each legacy kind identifies exactly one
// locked part or one inventory-limited editable instance. Never guess a
// route for ambiguous historical recipes or change an existing mission.
export function exactLegacyVariant(puzzle: Authored): Authored | undefined {
  const next = structuredClone(puzzle);
  const roles = new Map<Kind, EvidenceRole>();
  if (next.level.evidenceRoles !== undefined) return;
  const routeId = (kind: Kind): string | undefined => {
    const fixed = next.level.parts.filter((part) => part.kind === kind);
    const editable = next.solution.filter((part) => part.kind === kind);
    const limit = next.level.inventory?.[kind] ?? 0;
    if (!next.level.inventory) return;
    if (fixed.length === 1 && fixed[0].id.startsWith('challenge-') && !editable.length && limit === 0)
      return fixed[0].id;
    if (fixed.length || editable.length !== 1 || limit !== 1) return;
    const role = { id: 'role-' + kind, kind };
    roles.set(kind, role);
    return role.id;
  };
  let changed = false;
  for (const goal of next.level.goals) {
    if (goal.viaIds !== undefined || goal.evidence !== undefined) return;
    if (!goal.via) continue;
    const kinds = typeof goal.via === 'string' ? [goal.via] : goal.via;
    const ids = kinds.map(routeId);
    if (!ids.length || ids.some((id) => id === undefined)) return;
    goal.viaIds = ids as string[];
    changed = true;
  }
  if (!changed) return;
  if (roles.size) next.level.evidenceRoles = [...roles.values()];
  next.level.title += ' — exact route';
  return next;
}
