import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/appliance/en.ts';
import ru from './i18n/text/appliance/ru.ts';
import de from './i18n/text/appliance/de.ts';
import fr from './i18n/text/appliance/fr.ts';
import es from './i18n/text/appliance/es.ts';
import zh from './i18n/text/appliance/zh.ts';
import ja from './i18n/text/appliance/ja.ts';
import ko from './i18n/text/appliance/ko.ts';
import nb from './i18n/text/appliance/nb.ts';

// Names, library text and lesson text for the G08 household electrics.
export const applianceCopy = defineCopy('kinetic.appliance', en, { ru, de, fr, es, zh, ja, ko, nb });
