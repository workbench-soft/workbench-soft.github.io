import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/mission-menu/en.ts';
import ru from './i18n/text/mission-menu/ru.ts';
import de from './i18n/text/mission-menu/de.ts';
import fr from './i18n/text/mission-menu/fr.ts';
import es from './i18n/text/mission-menu/es.ts';
import zh from './i18n/text/mission-menu/zh.ts';
import ja from './i18n/text/mission-menu/ja.ts';
import ko from './i18n/text/mission-menu/ko.ts';
import nb from './i18n/text/mission-menu/nb.ts';

export const missionMenuCopy = defineCopy('mission.menu', en, { ru, de, fr, es, zh, ja, ko, nb });
