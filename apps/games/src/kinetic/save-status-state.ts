import type { EditorState } from './state.ts';
import type { SaveStatus } from './save-status.ts';

const statuses = new WeakMap<EditorState, SaveStatus>();
export const readSaveStatus = (s: EditorState) => statuses.get(s);
export const rememberSaveStatus = (s: EditorState, status: SaveStatus) => statuses.set(s, status);

const queued = new WeakMap<EditorState, number>();
/** Design edits waiting in the local outbox, as the save status last showed. */
export const readQueued = (s: EditorState) => queued.get(s) ?? 0;
export const rememberQueued = (s: EditorState, count: number) => queued.set(s, count);
