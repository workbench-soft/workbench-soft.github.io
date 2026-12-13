import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/library-rows/en.ts';
import ru from './i18n/text/library-rows/ru.ts';
import de from './i18n/text/library-rows/de.ts';
import fr from './i18n/text/library-rows/fr.ts';
import es from './i18n/text/library-rows/es.ts';
import zh from './i18n/text/library-rows/zh.ts';
import ja from './i18n/text/library-rows/ja.ts';
import ko from './i18n/text/library-rows/ko.ts';
import nb from './i18n/text/library-rows/nb.ts';

export const libraryRowCopy = defineCopy('library.rows', en, { ru, de, fr, es, zh, ja, ko, nb });
