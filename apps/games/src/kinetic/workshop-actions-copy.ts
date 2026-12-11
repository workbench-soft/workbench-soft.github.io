import { defineCopy } from './i18n/define.ts';
import ru from './i18n/text/workshop-actions/ru.ts';
import de from './i18n/text/workshop-actions/de.ts';
import fr from './i18n/text/workshop-actions/fr.ts';
import es from './i18n/text/workshop-actions/es.ts';
import zh from './i18n/text/workshop-actions/zh.ts';
import ja from './i18n/text/workshop-actions/ja.ts';
import ko from './i18n/text/workshop-actions/ko.ts';
import nb from './i18n/text/workshop-actions/nb.ts';

/** Workshop action text: part nudges, mission change, button presses, paste, empty library and builder cursors. */
const en = {
  poseRange: 'Position or rotation is outside the supported range.',
  poseLimit: 'The part cannot move farther in that direction.',
  newMissionLocal:
    'Start a new mission in this local project? This replaces its current design. Earlier revisions remain recoverable.',
  newMissionShared: 'Start a new mission? This replaces the shared blueprint for everyone.',
  pressChanged: 'Run or control state changed. Review the latest state.',
  pressSent: 'Press sent to the server.',
  pressNotSent: 'Press not sent.',
  builder: 'Builder {id}',
  emptyFavorites: 'No favorites yet. Choose All parts and use a Favorite star.',
  emptyRecent: 'No recent parts yet. Choose All parts and select a part.',
  emptyMatch: 'No matching parts. Change the filters.',
  pasteTooLarge: 'Selection text is too large. Keep it within 128 KiB of UTF-8 text.',
  pasteUnreadable: 'Paste could not be read as a supported Kinetic selection.',
  pasteChanged: 'Selection text changed. Review it before pasting.',
  pasteReading: 'Reading selection from clipboard…',
  pasteCancelled: 'Paste cancelled because the selection, workshop or view changed. Try again.',
  pasteUnavailable: 'Clipboard access is unavailable. Paste selection text below, then choose Paste text.',
};
export type WorkshopActionsText = {
  poseRange: string;
  poseLimit: string;
  newMissionLocal: string;
  newMissionShared: string;
  pressChanged: string;
  pressSent: string;
  pressNotSent: string;
  builder: string;
  emptyFavorites: string;
  emptyRecent: string;
  emptyMatch: string;
  pasteTooLarge: string;
  pasteUnreadable: string;
  pasteChanged: string;
  pasteReading: string;
  pasteCancelled: string;
  pasteUnavailable: string;
};

export const workshopActionsCopy = defineCopy('workshop.actions', en, { ru, de, fr, es, zh, ja, ko, nb });
