import type { EditorState } from './state.ts';
import type { Incoming } from './protocol.ts';
import { acceptRevision } from './revision-sync.ts';
import { updateFeedback } from './feedback-ui.ts';
import { editNoticeCopy } from './edit-notice-copy.ts';

export function acceptRoomSnapshot(s: EditorState, message: Extract<Incoming, { t: 'state' }>): boolean {
  const result = acceptRevision(s.revision, message);
  if (result.kind === 'ignore') {
    if (result.reason !== 'stale' || !s.connected) {
      s.connected = false;
      s.socket?.close();
      updateFeedback('notice', editNoticeCopy().revision);
    }
    return false;
  }
  s.revision = result.revision;
  return true;
}
