import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/genre-surprise/en.ts';
import ru from './i18n/text/genre-surprise/ru.ts';
import de from './i18n/text/genre-surprise/de.ts';
import fr from './i18n/text/genre-surprise/fr.ts';
import es from './i18n/text/genre-surprise/es.ts';
import zh from './i18n/text/genre-surprise/zh.ts';
import ja from './i18n/text/genre-surprise/ja.ts';
import ko from './i18n/text/genre-surprise/ko.ts';
import nb from './i18n/text/genre-surprise/nb.ts';

// Names, library text and lesson text for the G11 toys and surprise mechanisms.
export const surpriseCopy = defineCopy('kinetic.genreSurprise', en, { ru, de, fr, es, zh, ja, ko, nb });
