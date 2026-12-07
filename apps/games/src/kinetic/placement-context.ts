import type { EditorState } from './state.ts';
import { placementDraft } from './placement-draft.ts';
import { selectionActionContext } from './selection-action-context.ts';

export function placementContext(s: EditorState) {
  return JSON.stringify([placementDraft(s).generation, selectionActionContext(s)]);
}

export function placementUnchanged(s: EditorState, expected?: string) {
  return expected === undefined || placementContext(s) === expected;
}
