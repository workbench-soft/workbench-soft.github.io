import { groupFields, remapWholeGroups } from './machine-part-groups.ts';
import { isPart, LIMIT, type Blueprint, type Part } from './machine.ts';
import { copyPart, hasMechanicalSettings } from './machine-part-settings.ts';
import { copyLink } from './machine-wire-roles.ts';
import { canAddPart } from './machine-inventory.ts';
import { locked } from './machine-levels.ts';
import { isBlueprint } from './machine-blueprint-schema.ts';
import { physicsBudgetIssue } from './machine-resource-budget.ts';
import { groupLinkIssue } from './machine-group-links.ts';
import { validGroupId, type DuplicateParts } from './machine-group-command.ts';
import { spaceFields } from './machine-space.ts';

export type GroupActionPlan = { design: Blueprint; reason?: never } | { design?: never; reason: string };

export function copyGroup(
  design: Blueprint,
  level: number,
  edit: DuplicateParts,
  makeId: () => string,
): GroupActionPlan {
  const mapping = new Map(edit.bases.map((base, i) => [base.id, edit.ids[i]]));
  const existing = new Set(design.parts.map((part) => part.id));
  if (edit.ids.some((id) => existing.has(id) || locked(id))) return { reason: 'Copies need fresh editable part IDs.' };
  const parts = [...design.parts];
  const copied: Blueprint = { parts: [], links: [] };
  // Preserve authoritative part order even if selection order differs on a retry.
  for (const original of design.parts) {
    const id = mapping.get(original.id);
    if (!id) continue;
    if (level !== -1 && hasMechanicalSettings(original))
      return { reason: 'Custom mechanical settings can only be copied in Free workshop.' };
    const part: Part = copyPart({ ...original, id, x: original.x + edit.dx, y: original.y + edit.dy });
    if (!isPart(part)) return { reason: 'The complete selection must fit within the workspace bounds.' };
    if (!canAddPart(parts, level, part.kind))
      return { reason: 'Not enough part inventory or room capacity for this copy.' };
    parts.push(part);
    copied.parts.push(part);
  }
  const internal = design.links.filter((link) => mapping.has(link.from) && mapping.has(link.to));
  if (design.links.length + internal.length > LIMIT)
    return { reason: 'Duplicating the selection exceeds the connection limit.' };
  const linkIds = new Set(design.links.map((link) => link.id));
  for (const link of internal) {
    const id = makeId();
    if (!validGroupId(id) || linkIds.has(id)) return { reason: 'A fresh connection ID could not be allocated.' };
    linkIds.add(id);
    copied.links.push(copyLink({ ...link, id, from: mapping.get(link.from)!, to: mapping.get(link.to)! }));
  }
  const groups = [...(design.groups ?? []), ...remapWholeGroups(design.groups, mapping)];
  const next = {
    parts,
    links: [...design.links, ...copied.links],
    ...groupFields(groups),
    ...spaceFields(design.space),
  };
  if (!isBlueprint(next)) return { reason: 'The copied construction contains invalid parts or connections.' };
  const reason = physicsBudgetIssue(next) ?? groupLinkIssue(next, copied, level);
  return reason ? { reason } : { design: next };
}
