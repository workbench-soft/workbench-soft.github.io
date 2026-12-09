import { LIMIT, type Blueprint } from './machine.ts';
import { locked } from './machine-levels.ts';
import { validGroupId } from './machine-group-command.ts';

export const SAVE_PART_GROUP = 'save-part-group';
export const REMOVE_PART_GROUP = 'remove-part-group';
export const PART_GROUPS_CAPABILITY = 'part-groups';
export const GROUP_NAME_LIMIT = 60;
export type PartGroup = { id: string; members: string[]; name?: string };
export type PartGroupEdit =
  | { t: typeof SAVE_PART_GROUP; group: PartGroup }
  | { t: typeof REMOVE_PART_GROUP; id: string };
export const isPartGroupEditType = (type: unknown) => type === SAVE_PART_GROUP || type === REMOVE_PART_GROUP;

export function isPartGroup(value: unknown): value is PartGroup {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const { id, members, name } = value as Partial<PartGroup>;
  if (!validGroupId(id) || !Array.isArray(members) || members.length < 2 || members.length > LIMIT) return false;
  if (name !== undefined && (typeof name !== 'string' || !name.trim() || name.length > GROUP_NAME_LIMIT)) return false;
  const seen = new Set<string>();
  for (const member of members) {
    if (!validGroupId(member) || locked(member) || seen.has(member)) return false;
    seen.add(member);
  }
  return true;
}

export const copyPartGroup = ({ id, name, members }: PartGroup): PartGroup => ({
  id,
  members: [...members],
  ...(name === undefined ? {} : { name }),
});
export const groupSignature = ({ id, name, members }: PartGroup) => [id, name, members];

export function validPartGroups(value: unknown, parts: ReadonlySet<string>): boolean {
  if (value === undefined) return true;
  if (!Array.isArray(value) || value.length > LIMIT / 2) return false;
  const ids = new Set<string>();
  const members = new Set<string>();
  for (const group of value) {
    if (!isPartGroup(group) || ids.has(group.id)) return false;
    ids.add(group.id);
    for (const part of group.members) {
      if (!parts.has(part) || members.has(part)) return false;
      members.add(part);
    }
  }
  return true;
}

export function groupFields(groups: PartGroup[] = []) {
  return groups.length ? { groups } : {};
}

export function isPartGroupEdit(value: unknown): value is PartGroupEdit {
  if (!value || typeof value !== 'object' || !('t' in value)) return false;
  if (value.t === SAVE_PART_GROUP) return 'group' in value && isPartGroup(value.group);
  return value.t === REMOVE_PART_GROUP && 'id' in value && validGroupId(value.id);
}

export function applyPartGroupEdit(design: Blueprint, edit: unknown) {
  if (!isPartGroupEdit(edit)) return false;
  const groups = design.groups ?? [];
  if (edit.t === REMOVE_PART_GROUP) {
    if (!groups.some(({ id }) => id === edit.id)) return false;
    setPartGroups(
      design,
      groups.filter(({ id }) => id !== edit.id),
    );
    return true;
  }
  const next = [...groups, copyPartGroup(edit.group)];
  if (!validPartGroups(next, new Set(design.parts.map(({ id }) => id)))) return false;
  setPartGroups(design, next);
  return true;
}

export function setPartGroups(design: Blueprint, groups: PartGroup[] = []) {
  if (groups.length) design.groups = groups;
  else delete design.groups;
}

export function removeGroupMembers(design: Blueprint, removed: ReadonlySet<string>) {
  if (!design.groups) return;
  setPartGroups(
    design,
    design.groups
      .map((group) => ({ ...group, members: group.members.filter((id) => !removed.has(id)) }))
      .filter(({ members }) => members.length >= 2),
  );
}

export function remapWholeGroups(groups: readonly PartGroup[] = [], ids: ReadonlyMap<string, string>) {
  return groups
    .filter(({ members }) => members.every((id) => ids.has(id)))
    .map((group) => {
      const members = group.members.map((id) => ids.get(id)!);
      return { ...group, id: members[0], members };
    });
}
