import { groupSignature } from './machine-part-groups.ts';
import { LIMIT, type Blueprint, type Part } from './machine.ts';
import { isCanonicalFragmentPart, isFragmentBlueprint, isFragmentId } from './machine-fragment-canonical.ts';
import { partSignature } from './machine-part-settings.ts';
import { linkSignature } from './machine-wire-roles.ts';

export const FRAGMENT_CAPABILITY = 'edit-fragments';
export const DELETE_PARTS = 'delete-parts';
export const INSERT_FRAGMENT = 'insert-fragment';
export type DeleteParts = { t: typeof DELETE_PARTS; bases: Part[] };
export type InsertFragment = { t: typeof INSERT_FRAGMENT; fragment: Blueprint };
export type FragmentEdit = DeleteParts | InsertFragment;
export const isFragmentType = (type: unknown) => type === DELETE_PARTS || type === INSERT_FRAGMENT;
const object = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);

export function isDeleteParts(value: unknown): value is DeleteParts {
  if (
    !object(value) ||
    value.t !== DELETE_PARTS ||
    !Array.isArray(value.bases) ||
    !value.bases.length ||
    value.bases.length > LIMIT
  )
    return false;
  const ids = new Set<string>();
  for (const base of value.bases) {
    if (!isCanonicalFragmentPart(base) || ids.has(base.id)) return false;
    ids.add(base.id);
  }
  return true;
}

export function isInsertFragment(value: unknown): value is InsertFragment {
  if (!object(value) || value.t !== INSERT_FRAGMENT || !isFragmentBlueprint(value.fragment)) return false;
  if (value.fragment.groups?.some(({ id }) => !isFragmentId(id))) return false;
  const ids = new Set<string>();
  for (const entity of [...value.fragment.parts, ...value.fragment.links]) {
    if (!isFragmentId(entity.id) || ids.has(entity.id)) return false;
    ids.add(entity.id);
  }
  return true;
}

export const isFragmentEdit = (value: unknown): value is FragmentEdit =>
  isDeleteParts(value) || isInsertFragment(value);

export function fragmentEditSignature(edit: FragmentEdit) {
  return edit.t === DELETE_PARTS
    ? edit.bases.toSorted((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)).map(partSignature)
    : [
        edit.fragment.parts.map(partSignature),
        edit.fragment.links.map(linkSignature),
        ...(edit.fragment.groups?.length ? [edit.fragment.groups.map(groupSignature)] : []),
      ];
}
