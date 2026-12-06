import type { EditorState } from './state.ts';

export type ClipboardState = {
  busy: boolean;
  text: string;
  open: boolean;
  message: string;
  version: number;
};
const states = new WeakMap<EditorState, ClipboardState>();
const listeners = new WeakMap<EditorState, () => void>();
export const watchClipboard = (s: EditorState, changed: () => void) => listeners.set(s, changed);

export function readClipboard(s: EditorState): ClipboardState {
  let state = states.get(s);
  if (!state) {
    state = { busy: false, text: '', open: false, message: '', version: 0 };
    states.set(s, state);
  }
  return state;
}

export function changeClipboard(s: EditorState, patch: Partial<Omit<ClipboardState, 'version'>>) {
  const state = readClipboard(s);
  if (!Object.entries(patch).some(([key, value]) => state[key as keyof ClipboardState] !== value)) return;
  Object.assign(state, patch, { version: state.version + 1 });
  listeners.get(s)?.();
}
