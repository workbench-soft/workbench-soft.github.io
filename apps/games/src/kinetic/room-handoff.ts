import type { EditorState } from './state.ts';

const restoring = new WeakSet<EditorState>();

/** Keep the room identity until a replacement Worker has sent its saved state. */
export function beginHandoff(s: EditorState) {
  restoring.add(s);
}

export const awaitingRoom = (s: EditorState) => restoring.has(s);

export function finishHandoff(s: EditorState) {
  restoring.delete(s);
}

/** Mission loading can finish after the original connection has gone away. */
export function onCurrentSocket(s: EditorState, socket: WebSocket, apply: () => void) {
  if (s.socket === socket && !s.membershipDenied) apply();
}
