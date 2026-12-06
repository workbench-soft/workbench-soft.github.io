import type { EditorState } from './state.ts';
import type { Incoming } from './protocol.ts';
import { acceptRevision } from './revision-sync.ts';
import { updateFeedback } from './feedback-ui.ts';

export function acceptRoomSnapshot(s: EditorState, message: Extract<Incoming, { t: 'state' }>): boolean {
  const result = acceptRevision(s.revision, message);
  if (result.kind === 'ignore') {
    if (result.reason !== 'stale' || !s.connected) {
      s.connected = false;
      s.socket?.close();
      updateFeedback('notice', 'Room revision could not be verified. Reconnecting before editing.');
    }
    return false;
  }
  s.revision = result.revision;
  return true;
}
