import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/inspection/en.ts';
import ru from './i18n/text/inspection/ru.ts';
import de from './i18n/text/inspection/de.ts';
import fr from './i18n/text/inspection/fr.ts';
import es from './i18n/text/inspection/es.ts';
import zh from './i18n/text/inspection/zh.ts';
import ja from './i18n/text/inspection/ja.ts';
import ko from './i18n/text/inspection/ko.ts';
import nb from './i18n/text/inspection/nb.ts';

export const inspectionCopy = defineCopy('inspection.live', en, { ru, de, fr, es, zh, ja, ko, nb });
