import { defineCopy } from './i18n/define.ts';
import ru from './i18n/text/edit-notices/ru.ts';
import de from './i18n/text/edit-notices/de.ts';
import fr from './i18n/text/edit-notices/fr.ts';
import es from './i18n/text/edit-notices/es.ts';
import zh from './i18n/text/edit-notices/zh.ts';
import ja from './i18n/text/edit-notices/ja.ts';
import ko from './i18n/text/edit-notices/ko.ts';
import nb from './i18n/text/edit-notices/nb.ts';

/** Edit notices: room capabilities, fitting the scene and inserting a selection. */
const en = {
  moveUnavailable: 'Group movement is unavailable in this room. Reconnect before trying again.',
  historyUnavailable: 'Undo and redo are unavailable in this room. Reconnect before trying again.',
  groupUnavailable: 'Group editing is unavailable in this room. Reconnect before trying again.',
  groupActionsUnavailable:
    'Group duplication and deletion are unavailable in this room. Reconnect before trying again.',
  fitted: 'Scene centered at minimum zoom. Pan to inspect distant parts.',
  outside: 'The whole selection must fit inside the workshop. Move the view or original parts and try again.',
  noFit: 'The whole selection cannot be added with the available parts, connection rules or scene limits.',
  notQueued: 'The selection change could not be queued. Wait for synchronization and try again.',
};
export type EditNoticesText = {
  moveUnavailable: string;
  historyUnavailable: string;
  groupUnavailable: string;
  groupActionsUnavailable: string;
  fitted: string;
  outside: string;
  noFit: string;
  notQueued: string;
};

export const editNoticesCopy = defineCopy('edit.capability-notices', en, { ru, de, fr, es, zh, ja, ko, nb });
