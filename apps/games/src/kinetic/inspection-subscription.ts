import { inspectionState } from './inspection-state.ts';
import type { EditorState } from './state.ts';
import { refreshLocalInspection, hasLocalInspection } from './inspection-local.ts';
import { replayIsOpen } from './replay-presence.ts';
import { inspectionCopy } from './inspection-copy.ts';

export function stopInspection(s: EditorState) {
  const state = inspectionState(s);
  if (state.requestId && state.socket?.readyState === WebSocket.OPEN) {
    try {
      state.socket.send(JSON.stringify({ t: 'inspect-subscribe', v: 1, requestId: state.requestId, partId: null }));
    } catch {
      /* A closed socket already ends its subscription. */
    }
  }
  state.socket = state.frame = state.requestId = state.partId = undefined;
}
export function syncInspection(s: EditorState) {
  const state = inspectionState(s);
  if (
    !state.enabled ||
    !s.connected ||
    !state.supported ||
    !s.selected ||
    document.visibilityState === 'hidden' ||
    replayIsOpen(s)
  ) {
    stopInspection(s);
    return;
  }
  if (hasLocalInspection(s)) {
    if (state.partId !== s.selected) {
      stopInspection(s);
      state.partId = s.selected;
      state.requestId = crypto.randomUUID();
      state.message = undefined;
      refreshLocalInspection(s, true);
    }
    return;
  }
  if (!s.socket || s.socket.readyState !== WebSocket.OPEN) return;
  if (state.socket === s.socket && state.partId === s.selected) return;
  stopInspection(s);
  state.requestId = crypto.randomUUID();
  state.partId = s.selected;
  state.socket = s.socket;
  state.message = undefined;
  try {
    // Read-only messages are available to viewers and never enter the mutation outbox.
    s.socket.send(JSON.stringify({ t: 'inspect-subscribe', v: 1, requestId: state.requestId, partId: state.partId }));
  } catch {
    stopInspection(s);
    state.message = inspectionCopy().interrupted;
  }
}
