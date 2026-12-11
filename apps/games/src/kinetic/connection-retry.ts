import type { EditorState } from './state.ts';
import { updateFeedback } from './feedback-ui.ts';
import { inspector } from './inspector.ts';
import { disconnectOutbox } from './outbox-ui.ts';
import { ReconnectTimer } from './reconnect-timer.ts';
import { noteRoomFailure } from './room-offline-fallback.ts';
import { onAppForeground } from './app-lifecycle.ts';
import { recordClientEvent } from './client-telemetry.ts';
import { connectionCopy } from './connection-copy.ts';

const timers = new WeakMap<EditorState, ReconnectTimer>();

export function cancelReconnect(s: EditorState) {
  timers.get(s)?.cancel();
}

export function denyMembership(s: EditorState, message: string) {
  cancelReconnect(s);
  s.membershipDenied = true;
  s.connected = false;
  s.sound.sync(false, false);
  disconnectOutbox(s);
  updateFeedback('status', connectionCopy().membership);
  updateFeedback('notice', message);
  inspector(s);
}

export function reconnect(s: EditorState, connect: () => Promise<void>) {
  if (s.membershipDenied) return;
  if (navigator.onLine === false) {
    cancelReconnect(s);
    updateFeedback('status', connectionCopy().offline);
    return;
  }
  let timer = timers.get(s);
  if (!timer) timers.set(s, (timer = new ReconnectTimer()));
  if (timer.schedule(s.retry, () => void connect())) {
    s.retry++;
    updateFeedback('status', connectionCopy().reconnecting);
  }
}

// A room that never loaded hands over to a local workshop instead of retrying forever.
export function reconnectOrLeave(s: EditorState, connect: () => Promise<void>, offline?: boolean, busy = false) {
  recordClientEvent('client_reconnect', { offline: !!offline, busy });
  if (!noteRoomFailure(s, offline, busy)) reconnect(s, connect);
}

export function bindReconnectLifecycle(s: EditorState, connect: () => Promise<void>) {
  const wake = () => {
    if (s.membershipDenied || s.connected || s.connecting || s.socket || navigator.onLine === false) return;
    cancelReconnect(s);
    void connect();
  };
  const offline = () => {
    if (!s.socket && !s.membershipDenied) reconnect(s, connect);
  };
  window.addEventListener('online', wake);
  window.addEventListener('offline', offline);
  // Visible tabs, restored pages and native app resume wake a dropped room connection.
  const releaseForeground = onAppForeground(wake);
  return () => {
    window.removeEventListener('online', wake);
    window.removeEventListener('offline', offline);
    releaseForeground();
    cancelReconnect(s);
  };
}
