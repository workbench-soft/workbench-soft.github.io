import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/genre-props/en.ts';
import ru from './i18n/text/genre-props/ru.ts';
import de from './i18n/text/genre-props/de.ts';
import fr from './i18n/text/genre-props/fr.ts';
import es from './i18n/text/genre-props/es.ts';
import zh from './i18n/text/genre-props/zh.ts';
import ja from './i18n/text/genre-props/ja.ts';
import ko from './i18n/text/genre-props/ko.ts';
import nb from './i18n/text/genre-props/nb.ts';

// Names, library text and lesson text for the G04 pipes, containers, balls and fragile targets.
export const propCopy = defineCopy('kinetic.genreProps', en, { ru, de, fr, es, zh, ja, ko, nb });
