import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/library/en.ts';
import ru from './i18n/text/library/ru.ts';
import de from './i18n/text/library/de.ts';
import fr from './i18n/text/library/fr.ts';
import es from './i18n/text/library/es.ts';
import zh from './i18n/text/library/zh.ts';
import ja from './i18n/text/library/ja.ts';
import ko from './i18n/text/library/ko.ts';
import nb from './i18n/text/library/nb.ts';

export const libraryCopy = defineCopy('library.groups', en, { ru, de, fr, es, zh, ja, ko, nb });
