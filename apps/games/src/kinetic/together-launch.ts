import type { EditorState } from './state.ts';

const KEY = 'kinetic-together-room';
const session = () => {
  try {
    return sessionStorage;
  } catch {
    return undefined;
  }
};

/** Play together: remember the new private workshop so its invitations open once the owner joins it. */
export function markTogether(room: string) {
  session()?.setItem(KEY, room);
}

/** Opens the invitation controls once, after the owner of the marked workshop has connected. */
export function consumeTogether(s: EditorState, share: (s: EditorState) => unknown) {
  const store = session();
  if (!store || store.getItem(KEY) !== s.room || !s.connected || s.member?.role !== 'owner') return false;
  store.removeItem(KEY);
  void share(s);
  return true;
}
