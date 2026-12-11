import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/history/en.ts';
import ru from './i18n/text/history/ru.ts';
import de from './i18n/text/history/de.ts';
import fr from './i18n/text/history/fr.ts';
import es from './i18n/text/history/es.ts';
import zh from './i18n/text/history/zh.ts';
import ja from './i18n/text/history/ja.ts';
import ko from './i18n/text/history/ko.ts';
import nb from './i18n/text/history/nb.ts';

export const historyCopy = defineCopy('history', en, { ru, de, fr, es, zh, ja, ko, nb });
