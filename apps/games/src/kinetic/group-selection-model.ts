import { locked } from '../shared/machine-levels.ts';
import { selectionOptions } from './selection-model.ts';
import { selectionIds } from './selection-state.ts';
import type { EditorState } from './state.ts';

type SelectionState = Pick<EditorState, 'design' | 'selected'> & { selectedIds?: Set<string> };

export function groupSelectionModel(s: SelectionState) {
  const selected = new Set(selectionIds(s));
  const rows = selectionOptions(s.design.parts).map((option) => ({
    ...option,
    checked: selected.has(option.id),
    locked: locked(option.id),
    primary: option.id === s.selected,
  }));
  const editable = rows.filter((row) => !row.locked);
  return {
    rows,
    count: rows.filter((row) => row.checked).length,
    primary: rows.find((row) => row.primary)?.label ?? '',
    canSelectAll: editable.some((row) => !row.checked),
  };
}

export type GroupSelectionModel = ReturnType<typeof groupSelectionModel>;
