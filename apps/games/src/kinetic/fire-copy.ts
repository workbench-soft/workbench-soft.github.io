import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/fire-parts/en.ts';
import ru from './i18n/text/fire-parts/ru.ts';
import de from './i18n/text/fire-parts/de.ts';
import fr from './i18n/text/fire-parts/fr.ts';
import es from './i18n/text/fire-parts/es.ts';
import zh from './i18n/text/fire-parts/zh.ts';
import ja from './i18n/text/fire-parts/ja.ts';
import ko from './i18n/text/fire-parts/ko.ts';
import nb from './i18n/text/fire-parts/nb.ts';

// Names and inspector text for the G01 fire and blast parts.
export const fireCopy = defineCopy('kinetic.fire-parts', en, { ru, de, fr, es, zh, ja, ko, nb });
