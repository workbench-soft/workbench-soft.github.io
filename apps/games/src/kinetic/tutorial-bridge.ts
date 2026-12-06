import type { EditorState } from './state.ts';

const observers = new WeakMap<EditorState, () => void>();

export function bindTutorialObserver(state: EditorState, observer: () => void) {
  observers.set(state, observer);
  return () => observers.delete(state);
}

export function updateTutorial(state: EditorState) {
  observers.get(state)?.();
}

export function tutorialInvitationCreated(room: string) {
  window.dispatchEvent(new CustomEvent('kinetic-tutorial-invitation', { detail: room }));
}
