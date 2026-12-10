import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/genre-nail/en.ts';
import ru from './i18n/text/genre-nail/ru.ts';
import de from './i18n/text/genre-nail/de.ts';
import fr from './i18n/text/genre-nail/fr.ts';
import es from './i18n/text/genre-nail/es.ts';
import zh from './i18n/text/genre-nail/zh.ts';
import ja from './i18n/text/genre-nail/ja.ts';
import ko from './i18n/text/genre-nail/ko.ts';
import nb from './i18n/text/genre-nail/nb.ts';

// Names, library text and lesson text for the G05 nails, planks and loose wheels.
export const nailCopy = defineCopy('kinetic.genreNail', en, { ru, de, fr, es, zh, ja, ko, nb });
