import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/space/en.ts';
import ru from './i18n/text/space/ru.ts';
import de from './i18n/text/space/de.ts';
import fr from './i18n/text/space/fr.ts';
import es from './i18n/text/space/es.ts';
import zh from './i18n/text/space/zh.ts';
import ja from './i18n/text/space/ja.ts';
import ko from './i18n/text/space/ko.ts';
import nb from './i18n/text/space/nb.ts';

export const spaceCopy = defineCopy('kinetic.space', en, { ru, de, fr, es, zh, ja, ko, nb });
