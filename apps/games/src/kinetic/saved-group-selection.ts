import type { EditorState } from './state.ts';
import { isSelected, replaceSelection, selectionVersion, selectOnly, type SelectionState } from './selection-state.ts';
import { locked } from '../shared/machine-levels.ts';

type State = SelectionState & Pick<EditorState, 'design'>;
const individual = new WeakMap<State, number>();

export function selectGroupMember(s: State, id: string) {
  selectOnly(s, id);
  individual.set(s, selectionVersion(s));
}

export function selectCanvasPart(s: State, id: string, editMember: boolean) {
  if (editMember || locked(id)) return selectGroupMember(s, id);
  if (isSelected(s, id)) {
    // An explicit single-part pick stays active for subsequent drags.
    if (individual.get(s) === selectionVersion(s)) return;
    if ((s.selectedIds?.size ?? 0) > 1) return replaceSelection(s, s.selectedIds!, id);
  }
  const group = s.design.groups?.find(({ members }) => members.includes(id));
  replaceSelection(s, group?.members ?? [id], id);
}
