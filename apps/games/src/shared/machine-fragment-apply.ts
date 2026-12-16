import { copyPartGroup, removeGroupMembers, setPartGroups, validPartGroups } from './machine-part-groups.ts';
import { LIMIT, type Blueprint } from './machine.ts';
import { locked } from './machine-levels.ts';
import { samePose } from './machine-edit-base.ts';
import { copyPart, hasMechanicalSettings } from './machine-part-settings.ts';
import { copyLink } from './machine-wire-roles.ts';
import { canAddPart } from './machine-inventory.ts';
import { validStoredConnection } from './machine-stored-link.ts';
import { isDeleteParts, isInsertFragment } from './machine-fragment-command.ts';
import { partsFitSpace, spaceOf } from './machine-space.ts';

export function applyDeleteParts(design: Blueprint, value: unknown): boolean {
  if (!isDeleteParts(value)) return false;
  const current = new Map(design.parts.map((part) => [part.id, part]));
  for (const base of value.bases) {
    const part = current.get(base.id);
    if (!part || locked(part.id) || !samePose(part, base)) return false;
  }
  const ids = new Set(value.bases.map((part) => part.id));
  design.parts = design.parts.filter((part) => !ids.has(part.id));
  design.links = design.links.filter((link) => !ids.has(link.from) && !ids.has(link.to));
  removeGroupMembers(design, ids);
  return true;
}

export function applyInsertFragment(design: Blueprint, level: number, value: unknown): boolean {
  if (!isInsertFragment(value)) return false;
  const fragment = value.fragment;
  if (design.parts.length + fragment.parts.length > LIMIT || design.links.length + fragment.links.length > LIMIT)
    return false;
  // Depth and turn only fit a spatial world; a planar room refuses them whole.
  if (!partsFitSpace(fragment.parts, spaceOf(design))) return false;
  const existing = new Set([...design.parts, ...design.links].map(({ id }) => id));
  if ([...fragment.parts, ...fragment.links].some(({ id }) => existing.has(id))) return false;
  const parts = [...design.parts];
  for (const part of fragment.parts) {
    if (locked(part.id) || (level !== -1 && hasMechanicalSettings(part)) || !canAddPart(parts, level, part.kind))
      return false;
    parts.push(copyPart(part));
  }
  const links = [...design.links];
  const byId = new Map(parts.map((part) => [part.id, part]));
  for (const link of fragment.links) {
    const a = byId.get(link.from)!,
      b = byId.get(link.to)!;
    if (!validStoredConnection(a, b, links, level, link, parts, design.space)) return false;
    links.push(copyLink(link));
  }
  const groups = [...(design.groups ?? []), ...(fragment.groups ?? []).map(copyPartGroup)];
  if (!validPartGroups(groups, new Set(byId.keys()))) return false;
  setPartGroups(design, groups);
  design.parts = parts;
  design.links = links;
  return true;
}
