import type { EditorState } from './state.ts';
import type { LocalDraftController } from './local-editor-controller.ts';

const sessions = new WeakMap<EditorState, LocalDraftController>();
export const localController = (state: EditorState) => sessions.get(state);
export const setLocalController = (state: EditorState, controller: LocalDraftController) =>
  sessions.set(state, controller);
export const localProjectsChanged = () => window.dispatchEvent(new Event('kinetic-local-projects-updated'));
