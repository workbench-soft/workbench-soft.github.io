import { isParticipant } from '../shared/machine-participant.ts';
import type { EditorState } from './state.ts';
import { roomRolesCopy } from './room-roles-copy.ts';
import { roomActivityCopy } from './room-activity-copy.ts';
import { updateFeedback } from './feedback-ui.ts';
import { fill } from './i18n/define.ts';

/**
 * The owner changed this member's role while its socket stayed open. The room
 * already applies the new role; here the controls follow it. Returns true when
 * the message was a member update.
 */
export function receiveMemberUpdate(s: EditorState, msg: { t?: unknown; member?: unknown }): boolean {
  if (msg.t !== 'member') return false;
  const member = msg.member;
  if (!s.member || !isParticipant(member) || member.participantId !== s.member.participantId) return true;
  if (member.role === s.member.role) return true;
  s.member = { participantId: member.participantId, role: member.role };
  const role = roomActivityCopy().roles[member.role];
  updateFeedback('notice', fill(roomRolesCopy().yourRole, { role }));
  return true;
}
