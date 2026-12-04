import { locked } from '../shared/machine-levels.ts';

export type SelectionState = { selected: string; selectedIds?: Set<string> };
const versions = new WeakMap<SelectionState, number>();
export const selectionVersion = (s: SelectionState) => versions.get(s) ?? 0;
export const selectionEpoch = selectionVersion;

export function selectionIds(s: SelectionState): string[] {
  if (!s.selected) return [];
  return s.selectedIds?.has(s.selected) ? [...s.selectedIds] : [s.selected];
}

export const selectionCount = (s: SelectionState) =>
  s.selectedIds?.has(s.selected) ? s.selectedIds.size : Number(!!s.selected);
export const isSelected = (s: SelectionState, id: string) =>
  s.selectedIds?.has(s.selected) ? s.selectedIds.has(id) : !!id && s.selected === id;

export function replaceSelection(s: SelectionState, ids: Iterable<string>, preferred = s.selected) {
  const next = new Set([...ids].filter(Boolean));
  const primary = next.has(preferred) ? preferred : (next.values().next().value ?? '');
  const previous = selectionIds(s);
  if (s.selected !== primary || previous.length !== next.size || previous.some((id) => !next.has(id)))
    versions.set(s, selectionVersion(s) + 1);
  s.selected = primary;
  s.selectedIds?.clear();
  for (const id of next) s.selectedIds?.add(id);
}

export function selectOnly(s: SelectionState, id: string) {
  replaceSelection(s, id ? [id] : [], id);
}

export function toggleSelection(s: SelectionState, id: string) {
  if (locked(id)) return selectOnly(s, id);
  const ids = new Set(selectionIds(s).filter((item) => !locked(item)));
  if (ids.has(id)) ids.delete(id);
  else ids.add(id);
  replaceSelection(s, ids);
}

export function reconcileSelection(s: SelectionState, existing: Iterable<string>) {
  const ids = new Set(existing);
  replaceSelection(
    s,
    selectionIds(s).filter((id) => ids.has(id)),
  );
}
