import type { EditorState } from './state.ts';
import { updateFeedback } from './feedback-ui.ts';
import { inspector } from './inspector.ts';
import { disconnectOutbox } from './outbox-ui.ts';

export function denyMembership(s: EditorState, message: string) {
  s.membershipDenied = true;
  s.connected = false;
  s.sound.sync(false, false);
  disconnectOutbox(s);
  updateFeedback('status', 'Membership unavailable');
  updateFeedback('notice', message);
  inspector(s);
}

export function reconnect(s: EditorState, connect: () => Promise<void>) {
  if (s.membershipDenied) return;
  updateFeedback('status', 'Reconnecting…');
  const delay = Math.min(10000, 700 * 2 ** Math.min(s.retry++, 4));
  setTimeout(() => void connect(), delay);
}
