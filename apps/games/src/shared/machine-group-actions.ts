import { removeGroupMembers, setPartGroups } from './machine-part-groups.ts';
import type { Blueprint } from './machine.ts';
import { locked } from './machine-levels.ts';
import { samePose } from './machine-edit-base.ts';
import { isGroupAction, DELETE_PARTS } from './machine-group-command.ts';
import { copyGroup, type GroupActionPlan } from './machine-group-copy.ts';
export * from './machine-group-command.ts';
export type { GroupActionPlan } from './machine-group-copy.ts';

export function planGroupAction(
  design: Blueprint,
  level: number,
  value: unknown,
  makeId: () => string = () => crypto.randomUUID(),
): GroupActionPlan {
  if (!isGroupAction(value)) return { reason: 'Select valid, distinct parts for this action.' };
  const current = new Map(design.parts.map((part) => [part.id, part]));
  for (const base of value.bases) {
    const part = current.get(base.id);
    if (!part || locked(part.id) || !samePose(part, base))
      return { reason: 'A selected part is locked, missing or changed. Review the selection and try again.' };
  }
  if (value.t !== DELETE_PARTS) return copyGroup(design, level, value, makeId);
  const removed = new Set(value.bases.map((part) => part.id));
  const next = {
    ...design,
    parts: design.parts.filter((part) => !removed.has(part.id)),
    links: design.links.filter((link) => !removed.has(link.from) && !removed.has(link.to)),
  };
  removeGroupMembers(next, removed);
  return { design: next };
}

// Apply only the complete plan; rejected actions leave arrays and values untouched.
export function applyGroupAction(design: Blueprint, level: number, value: unknown, makeId?: () => string): boolean {
  const plan = planGroupAction(design, level, value, makeId);
  if (!plan.design) return false;
  design.parts = plan.design.parts;
  design.links = plan.design.links;
  setPartGroups(design, plan.design.groups);
  return true;
}
