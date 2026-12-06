import { isPart, LIMIT, WORLD, type Part } from './machine.ts';
import { partSignature } from './machine-part-settings.ts';

export const GROUP_ACTIONS_CAPABILITY = 'group-actions';
export const DELETE_PARTS = 'delete-parts';
export const DUPLICATE_PARTS = 'duplicate-parts';
export type DeleteParts = { t: typeof DELETE_PARTS; bases: Part[] };
export type DuplicateParts = { t: typeof DUPLICATE_PARTS; bases: Part[]; ids: string[]; dx: number; dy: number };
export type GroupAction = DeleteParts | DuplicateParts;

export const isGroupActionType = (value: unknown) => value === DELETE_PARTS || value === DUPLICATE_PARTS;
export const validGroupId = (value: unknown): value is string =>
  typeof value === 'string' && /^[a-zA-Z0-9-]{1,48}$/.test(value);

function validBases(value: unknown): value is { bases: Part[] } {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const { bases } = value as Partial<DeleteParts>;
  if (!Array.isArray(bases) || !bases.length || bases.length > LIMIT) return false;
  const ids = new Set<string>();
  for (const base of bases) {
    if (!isPart(base) || ids.has(base.id)) return false;
    ids.add(base.id);
  }
  return true;
}

export function isDeleteParts(value: unknown): value is DeleteParts {
  return validBases(value) && 't' in value && value.t === DELETE_PARTS;
}

export function isDuplicateParts(value: unknown): value is DuplicateParts {
  if (!validBases(value) || !('t' in value) || value.t !== DUPLICATE_PARTS) return false;
  const edit = value as DuplicateParts;
  if (!Array.isArray(edit.ids) || edit.ids.length !== edit.bases.length) return false;
  for (const delta of [edit.dx, edit.dy])
    if (typeof delta !== 'number' || !Number.isFinite(delta) || Math.abs(delta) > 2 * WORLD) return false;
  const ids = new Set(edit.bases.map((part) => part.id));
  for (const id of edit.ids) {
    if (!validGroupId(id) || ids.has(id)) return false;
    ids.add(id);
  }
  return true;
}

export function isGroupAction(value: unknown): value is GroupAction {
  return isDeleteParts(value) || isDuplicateParts(value);
}

export function groupActionSignature(edit: GroupAction) {
  const paired = edit.bases.map((base, i) => ({ base, id: edit.t === DUPLICATE_PARTS ? edit.ids[i] : undefined }));
  paired.sort((a, b) => (a.base.id < b.base.id ? -1 : a.base.id > b.base.id ? 1 : 0));
  return edit.t === DUPLICATE_PARTS
    ? [edit.dx, edit.dy, paired.map(({ base, id }) => [partSignature(base), id])]
    : paired.map(({ base }) => partSignature(base));
}
