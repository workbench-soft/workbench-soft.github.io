import type { EditorState } from './state.ts';
import { text } from './dom.ts';
import { inspector } from './inspector.ts';

export function denyMembership(s: EditorState, message: string) {
  s.membershipDenied = true;
  s.connected = false;
  text('status', 'Membership unavailable');
  text('notice', message);
  inspector(s);
}

export function reconnect(s: EditorState, connect: () => Promise<void>) {
  if (s.membershipDenied) return;
  text('status', 'Reconnecting…');
  const delay = Math.min(10000, 700 * 2 ** Math.min(s.retry++, 4));
  setTimeout(() => void connect(), delay);
}
