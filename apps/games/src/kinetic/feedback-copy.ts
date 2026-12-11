import { defineCopy } from './i18n/define.ts';
import ru from './i18n/text/feedback/ru.ts';
import de from './i18n/text/feedback/de.ts';
import fr from './i18n/text/feedback/fr.ts';
import es from './i18n/text/feedback/es.ts';
import zh from './i18n/text/feedback/zh.ts';
import ja from './i18n/text/feedback/ja.ts';
import ko from './i18n/text/feedback/ko.ts';
import nb from './i18n/text/feedback/nb.ts';

/** Room status bar text: connection state, people online and the welcome notice. */
const en = {
  connecting: 'Connecting…',
  connected: 'Connected',
  nobody: '— online',
  online: '{n} online',
  notice: 'Build something extraordinary, together.',
};
export type FeedbackText = { connecting: string; connected: string; nobody: string; online: string; notice: string };

export const feedbackCopy = defineCopy('feedback', en, { ru, de, fr, es, zh, ja, ko, nb });
