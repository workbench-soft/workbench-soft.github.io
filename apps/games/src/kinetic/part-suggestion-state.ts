import type { EditorState } from './state.ts';
import { placementDraft } from './placement-draft.ts';
import { selectionVersion } from './selection-state.ts';

const placed = new WeakMap<EditorState, { id: string; generation: number; selection: number }>();

export function rememberSuggestedSource(s: EditorState, id: string) {
  placed.set(s, { id, generation: placementDraft(s).generation, selection: selectionVersion(s) });
}

export function canSuggestWhilePlacing(s: EditorState) {
  const source = placed.get(s);
  return (
    source?.id === s.selected &&
    source.generation === placementDraft(s).generation &&
    source.selection === selectionVersion(s)
  );
}
