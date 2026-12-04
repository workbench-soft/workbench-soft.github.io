import type { EditorState } from './state.ts';
import { reportSettlement, type EditSettlement } from './outbox-settlement.ts';

const listeners = new WeakMap<EditorState, Set<EditSettlement>>();

export function observeEditSettlement(s: EditorState, listener: EditSettlement): () => void {
  let active = listeners.get(s);
  if (!active) listeners.set(s, (active = new Set()));
  active.add(listener);
  return () => active.delete(listener);
}

export function emitEditSettlement(s: EditorState, edit: object, accepted: boolean) {
  for (const listener of listeners.get(s) ?? []) reportSettlement(listener, edit, accepted);
}
