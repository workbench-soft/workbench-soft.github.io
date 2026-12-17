import type { EditorState } from './state.ts';
import { selectionVersion } from './selection-state.ts';

const dismissed = new WeakMap<EditorState, number>();

export function contextToolsDismissed(s: EditorState) {
  return dismissed.get(s) === selectionVersion(s);
}

export function dismissContextTools(s: EditorState) {
  if (s.selected) dismissed.set(s, selectionVersion(s));
  s.invalidate();
}

export function restoreContextTools(s: EditorState) {
  dismissed.delete(s);
}
