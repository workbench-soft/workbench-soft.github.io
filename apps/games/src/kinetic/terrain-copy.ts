import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/terrain/en.ts';
import ru from './i18n/text/terrain/ru.ts';
import de from './i18n/text/terrain/de.ts';
import fr from './i18n/text/terrain/fr.ts';
import es from './i18n/text/terrain/es.ts';
import zh from './i18n/text/terrain/zh.ts';
import ja from './i18n/text/terrain/ja.ts';
import ko from './i18n/text/terrain/ko.ts';
import nb from './i18n/text/terrain/nb.ts';

export const terrainCopy = defineCopy('kinetic.terrain', en, { ru, de, fr, es, zh, ja, ko, nb });
