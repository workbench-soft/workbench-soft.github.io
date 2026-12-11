import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/objective-text/en.ts';
import ru from './i18n/text/objective-text/ru.ts';
import de from './i18n/text/objective-text/de.ts';
import fr from './i18n/text/objective-text/fr.ts';
import es from './i18n/text/objective-text/es.ts';
import zh from './i18n/text/objective-text/zh.ts';
import ja from './i18n/text/objective-text/ja.ts';
import ko from './i18n/text/objective-text/ko.ts';
import nb from './i18n/text/objective-text/nb.ts';

export const objectiveCopy = defineCopy('objective.text', en, { ru, de, fr, es, zh, ja, ko, nb });
