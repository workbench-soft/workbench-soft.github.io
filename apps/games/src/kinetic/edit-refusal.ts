import type { EditAck, EditReject } from '../shared/machine-edit-envelope.ts';
import type { EditorState } from './state.ts';
import { modeCopy } from './mode-copy.ts';
import { outboxNoticeCopy } from './outbox-notice-copy.ts';
import { isPlacementCode, placementText } from './terrain-reason.ts';

type Room = Pick<EditorState, 'level'>;
const reasons = new WeakMap<Room, string>();

/** Why the room refused the last edit, in the person's language: a mission rule or a game mode rule. */
export function readRefusal(s: Room, result: EditAck | EditReject) {
  const code = result.t === 'edit-reject' ? result.code : undefined;
  const reason = code && (isPlacementCode(code) ? placementText(code, s.level) : modeCopy()[code]);
  if (reason) reasons.set(s, reason);
  else reasons.delete(s);
  return reason;
}

/** The outbox reports a refusal later, after it stored the draft. Its general words give way to the reason. */
export const refusalNotice = (s: Room, message: string) =>
  (message === outboxNoticeCopy().rejected && reasons.get(s)) || message;
