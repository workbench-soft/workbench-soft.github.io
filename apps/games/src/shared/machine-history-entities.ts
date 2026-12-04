import type { EntityPatch, Indexed } from './machine-history-patch.ts';

export function patchMatches<T extends { id: string }>(
  values: T[],
  patch: EntityPatch<T>,
  undo: boolean,
  same: (a?: T, b?: T) => boolean,
) {
  const expected = new Map((undo ? patch.after : patch.before).map(({ value }) => [value.id, value]));
  const current = new Map(values.map((value) => [value.id, value]));
  const ids = new Set([...patch.before, ...patch.after].map(({ value }) => value.id));
  return [...ids].every((id) => same(current.get(id), expected.get(id)));
}

// Replace surviving entities in place; insert restored ones at their saved index.
// Unrelated peer entities retain their relative order even when indices shifted.
export function patchEntities<T extends { id: string }>(values: T[], patch: EntityPatch<T>, undo: boolean): T[] {
  const desired = undo ? patch.before : patch.after;
  const replacements = new Map(desired.map(({ value }) => [value.id, value]));
  const ids = new Set([...patch.before, ...patch.after].map(({ value }) => value.id));
  const currentIds = new Set(values.map((value) => value.id));
  const result = values.flatMap((value) => {
    if (!ids.has(value.id)) return [value];
    const next = replacements.get(value.id);
    return next ? [next] : [];
  });
  for (const { value, index } of desired.toSorted((a, b) => a.index - b.index))
    if (!currentIds.has(value.id)) result.splice(Math.min(index, result.length), 0, value);
  return result;
}

export const restoring = <T extends { id: string }>(values: T[], desired: Indexed<T>[]) => {
  const ids = new Set(values.map((value) => value.id));
  return desired.filter(({ value }) => !ids.has(value.id));
};
