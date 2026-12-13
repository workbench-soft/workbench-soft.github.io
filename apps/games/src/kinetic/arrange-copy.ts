import { defineCopy } from './i18n/define.ts';
import ru from './i18n/text/arrange/ru.ts';
import de from './i18n/text/arrange/de.ts';
import fr from './i18n/text/arrange/fr.ts';
import es from './i18n/text/arrange/es.ts';
import zh from './i18n/text/arrange/zh.ts';
import ja from './i18n/text/arrange/ja.ts';
import ko from './i18n/text/arrange/ko.ts';
import nb from './i18n/text/arrange/nb.ts';

/** Arrange tool text: why arranging waits, the result notice and the align targets. */
const en = {
  changed: 'The selection or workshop changed. Review it before arranging again.',
  sent: 'Selection arrangement sent.',
  notSent: 'Arrangement was not sent. Review the selection and try again.',
  moveCancelled: 'Move cancelled before arranging the selection.',
  reconnect: 'Reconnect before arranging parts.',
  waitRun: 'Wait for the saved simulation action before arranging parts.',
  resetRun: 'Reset the simulation before arranging parts.',
  viewOnly: 'View-only members cannot arrange parts.',
  select: 'Select editable parts to arrange.',
  unsupported: 'Arrangement tools are unavailable in this room. Reconnect to check support.',
  unavailable: 'Arrangement is unavailable for this selection.',
  waitEdit: 'Wait for the saved edit before arranging parts.',
  left: 'Left edges',
  center: 'Horizontal centres',
  right: 'Right edges',
  top: 'Top edges',
  middle: 'Vertical centres',
  bottom: 'Bottom edges',
};
export type ArrangeText = {
  changed: string;
  sent: string;
  notSent: string;
  moveCancelled: string;
  reconnect: string;
  waitRun: string;
  resetRun: string;
  viewOnly: string;
  select: string;
  unsupported: string;
  unavailable: string;
  waitEdit: string;
  left: string;
  center: string;
  right: string;
  top: string;
  middle: string;
  bottom: string;
};

export const arrangeCopy = defineCopy('arrange', en, { ru, de, fr, es, zh, ja, ko, nb });
