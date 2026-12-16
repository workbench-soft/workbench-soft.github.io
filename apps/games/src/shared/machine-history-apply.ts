import { groupFields } from './machine-part-groups.ts';
import { spaceFields } from './machine-space.ts';
import { isBlueprint } from './machine-blueprint-schema.ts';
import type { Blueprint } from './machine.ts';
import { canAddPart } from './machine-inventory.ts';
import { locked } from './machine-levels.ts';
import { hasMechanicalSettings } from './machine-part-settings.ts';
import { restoreHistoryLink } from './machine-history-link.ts';
import { patchEntities, patchMatches, restoring } from './machine-history-entities.ts';
import { sameHistoryGroup, sameHistoryPart, sameHistoryLink, type HistoryPatch } from './machine-history-patch.ts';

export type HistoryResult = { design: Blueprint; reason?: never } | { design?: never; reason: 'changed' | 'limits' };

export function applyHistoryPatch(design: Blueprint, level: number, patch: HistoryPatch, undo: boolean): HistoryResult {
  if (
    !patchMatches(design.parts, patch.parts, undo, sameHistoryPart) ||
    !patchMatches(design.links, patch.links, undo, sameHistoryLink)
  )
    return { reason: 'changed' };
  const desiredParts = undo ? patch.parts.before : patch.parts.after;
  const desiredLinks = undo ? patch.links.before : patch.links.after;
  if ([...patch.parts.before, ...patch.parts.after].some(({ value }) => locked(value.id))) return { reason: 'limits' };
  if (level !== -1 && desiredParts.some(({ value }) => hasMechanicalSettings(value))) return { reason: 'limits' };
  const parts = patchEntities(design.parts, patch.parts, undo);
  const added = restoring(design.parts, desiredParts);
  const addedIds = new Set(added.map(({ value }) => value.id));
  const admitted = parts.filter((part) => !addedIds.has(part.id));
  for (const { value } of added) {
    if (!canAddPart(admitted, level, value.kind)) return { reason: 'limits' };
    admitted.push(value);
  }
  const changedLinkIds = new Set([...patch.links.before, ...patch.links.after].map(({ value }) => value.id));
  const links = design.links.filter((link) => !changedLinkIds.has(link.id));
  const byId = new Map(parts.map((part) => [part.id, part]));
  if (links.some((link) => !byId.has(link.from) || !byId.has(link.to))) return { reason: 'changed' };
  for (const { value } of desiredLinks.toSorted((a, b) => a.index - b.index)) {
    const a = byId.get(value.from),
      b = byId.get(value.to);
    const next = a && b && restoreHistoryLink(value, a, b, links, level, parts, design.space);
    if (
      !next ||
      next.type !== value.type ||
      next.from !== value.from ||
      next.to !== value.to ||
      next.targetPort !== value.targetPort
    )
      return { reason: 'limits' };
    links.push(value);
  }
  const groups = design.groups ?? [];
  if (patch.groups && !patchMatches(groups, patch.groups, undo, sameHistoryGroup)) return { reason: 'changed' };
  const next = {
    parts,
    links: patchEntities(design.links, patch.links, undo),
    ...groupFields(patch.groups ? patchEntities(groups, patch.groups, undo) : groups),
    ...spaceFields(design.space),
  };
  return isBlueprint(next) ? { design: structuredClone(next) } : { reason: 'limits' };
}
