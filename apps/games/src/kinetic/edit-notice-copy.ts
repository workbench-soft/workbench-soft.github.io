import { defineCopy } from './i18n/define.ts';
import ru from './i18n/text/edit-notice/ru.ts';
import de from './i18n/text/edit-notice/de.ts';
import fr from './i18n/text/edit-notice/fr.ts';
import es from './i18n/text/edit-notice/es.ts';
import zh from './i18n/text/edit-notice/zh.ts';
import ja from './i18n/text/edit-notice/ja.ts';
import ko from './i18n/text/edit-notice/ko.ts';
import nb from './i18n/text/edit-notice/nb.ts';

const en = {
  arrangement: 'Your arrangement was retained. Review the current selection, then choose the action again.',
  history: 'Your undo or redo was retained. Review your current history, then choose Undo or Redo again.',
  groupAction: 'The group action was retained. Review the current parts, then select the group and try again.',
  groupEdit: 'Your group edit was retained. Review the current parts, then select and choose the action again.',
  conflictOnly: 'Only revision conflicts can be retried here.',
  groupMove: 'The group move was retained. Review the current parts, then select and move the group again.',
  manual: 'Recreate this connection or deletion manually.',
  noPartData: 'Original part data is unavailable.',
  exists: 'This part already exists.',
  partChanged: 'The original part changed or is missing. Review and edit it manually.',
  notAllowed: 'The edit is not allowed in the current mission.',
  placeLabel: 'Place {part} at {x}, {y} ({angle}°)',
  moveLabel: 'Move or rotate {part} at {x}, {y} ({angle}°)',
  editingUnavailable: 'Editing is unavailable.',
  identity: 'Draft identity does not match the current room.',
  confirm: '{label} in {mission}? This sends a new edit to everyone in the room.',
  retryCancelled: 'Retry cancelled.',
  retryQueued: 'Retry queued. Check the save status for confirmation. Original draft retained.',
  retryNotQueued: 'Retry not queued. Check the save status and try again.',
  revision: 'Room revision could not be verified. Reconnecting before editing.',
  inviteCopied: 'Invite copied. Anyone with the link can edit.',
  copyInvite: 'Copy invite link',
  allowances: 'All connector allowances are used.',
  connectHint: 'Choose a part, start its connection, then choose a compatible destination.',
  rotationCancelled: 'Rotation cancelled.',
  rotationChanged: 'Rotation cancelled because the selection or workshop changed.',
};

export type EditNoticeText = typeof en;

/** Retrying rejected edits, room revision checks, invites, quick connect and rotation notices. */
export const editNoticeCopy = defineCopy('edit.notices', en, { ru, de, fr, es, zh, ja, ko, nb });
