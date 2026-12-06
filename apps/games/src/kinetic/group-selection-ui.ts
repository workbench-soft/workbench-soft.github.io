import { locked } from '../shared/machine-levels.ts';
import { cancelPointers } from './pointer-edit.ts';
import { replaceSelection, toggleSelection } from './selection-state.ts';
import type { EditorState } from './state.ts';

export function prepareSelectionChange(s: EditorState, clearConnection = true) {
  cancelPointers(s);
  if (clearConnection) s.firstLink = '';
}

export function groupSelectionActions(s: EditorState, onChange: () => void) {
  const change = (update: () => void) => {
    prepareSelectionChange(s);
    update();
    onChange();
  };
  return {
    onToggle: (id: string) => {
      if (!s.design.parts.some((part) => part.id === id) || locked(id)) return;
      change(() => toggleSelection(s, id));
    },
    onSelectAll: () =>
      change(() =>
        replaceSelection(
          s,
          s.design.parts.filter((part) => !locked(part.id)).map((part) => part.id),
        ),
      ),
    onClear: () => change(() => replaceSelection(s, [])),
  };
}
