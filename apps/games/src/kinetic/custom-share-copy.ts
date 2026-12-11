import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/custom-share/en.ts';
import ru from './i18n/text/custom-share/ru.ts';
import de from './i18n/text/custom-share/de.ts';
import fr from './i18n/text/custom-share/fr.ts';
import es from './i18n/text/custom-share/es.ts';
import zh from './i18n/text/custom-share/zh.ts';
import ja from './i18n/text/custom-share/ja.ts';
import ko from './i18n/text/custom-share/ko.ts';
import nb from './i18n/text/custom-share/nb.ts';

/** Text for sharing a verified revision by link and for the editor-link remix screen. */
export const customShareCopy = defineCopy('custom-share', en, { ru, de, fr, es, zh, ja, ko, nb });
