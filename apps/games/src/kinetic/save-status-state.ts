import type { EditorState } from './state.ts';
import type { SaveStatus } from './save-status.ts';

const statuses = new WeakMap<EditorState, SaveStatus>();
export const readSaveStatus = (s: EditorState) => statuses.get(s);
export const rememberSaveStatus = (s: EditorState, status: SaveStatus) => statuses.set(s, status);
