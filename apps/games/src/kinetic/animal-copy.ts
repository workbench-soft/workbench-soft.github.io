import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/animal/en.ts';
import ru from './i18n/text/animal/ru.ts';
import de from './i18n/text/animal/de.ts';
import fr from './i18n/text/animal/fr.ts';
import es from './i18n/text/animal/es.ts';
import zh from './i18n/text/animal/zh.ts';
import ja from './i18n/text/animal/ja.ts';
import ko from './i18n/text/animal/ko.ts';
import nb from './i18n/text/animal/nb.ts';

// Names, library text and lesson text for the G06 animals and their food.
export const animalCopy = defineCopy('kinetic.animal', en, { ru, de, fr, es, zh, ja, ko, nb });
