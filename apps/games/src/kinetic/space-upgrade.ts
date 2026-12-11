import { SPACE_UPGRADE_CLOSE } from '../shared/machine-space.ts';
import { cancelReconnect } from './connection-retry.ts';
import { updateFeedback } from './feedback-ui.ts';
import { inspector } from './inspector.ts';
import { spaceCopy } from './space-copy.ts';
import type { EditorState } from './state.ts';

/** The room holds a world this build can't read: say so and stop reconnecting. */
export function spaceUpgradeClosed(s: EditorState, code: number): boolean {
  if (code !== SPACE_UPGRADE_CLOSE) return false;
  const t = spaceCopy();
  cancelReconnect(s);
  s.membershipDenied = true;
  updateFeedback('status', t.status);
  updateFeedback('notice', t.updateRequired);
  inspector(s);
  return true;
}
