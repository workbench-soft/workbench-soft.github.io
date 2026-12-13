import { defineCopy } from '../../kinetic/i18n/define.ts';
import en from '../../kinetic/i18n/text/mission/en.ts';
import ru from '../../kinetic/i18n/text/mission/ru.ts';
import de from '../../kinetic/i18n/text/mission/de.ts';
import fr from '../../kinetic/i18n/text/mission/fr.ts';
import es from '../../kinetic/i18n/text/mission/es.ts';
import zh from '../../kinetic/i18n/text/mission/zh.ts';
import ja from '../../kinetic/i18n/text/mission/ja.ts';
import ko from '../../kinetic/i18n/text/mission/ko.ts';
import nb from '../../kinetic/i18n/text/mission/nb.ts';

/** Mission panel text: picker, objective, hints and task parts. */
export const missionCopy = defineCopy('kinetic.mission', en, { ru, de, fr, es, zh, ja, ko, nb });
