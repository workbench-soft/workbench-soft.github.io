import type { EditorState } from './state.ts';
import type { Incoming } from './protocol.ts';
import { PRESENCE, parsePresenceBroadcast } from '../shared/machine-presence.ts';
import { acceptRemotePresence, clearRemotePresence, removeRemotePresence } from './presence-model.ts';
import { resetLocalPresence } from './presence-sync.ts';

// Returns true when the message was presence only; `leave` still reaches the cursor handler.
export function receivePresenceEvent(s: EditorState, msg: Incoming): boolean {
  if (msg.t === 'welcome') {
    clearRemotePresence(s);
    resetLocalPresence(s);
    return true;
  }
  if (msg.t === 'leave') {
    removeRemotePresence(s, msg.id);
    return false;
  }
  if (msg.t !== PRESENCE) return false;
  const presence = parsePresenceBroadcast(msg);
  if (!presence || !acceptRemotePresence(s, presence, s.own)) return true;
  // Each claim schedules its own repaint, so an unrefreshed lease disappears on time.
  setTimeout(s.invalidate, presence.ttl + 50);
  return true;
}
