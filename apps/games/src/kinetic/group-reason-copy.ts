import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/group-reasons/en.ts';
import ru from './i18n/text/group-reasons/ru.ts';
import de from './i18n/text/group-reasons/de.ts';
import fr from './i18n/text/group-reasons/fr.ts';
import es from './i18n/text/group-reasons/es.ts';
import zh from './i18n/text/group-reasons/zh.ts';
import ja from './i18n/text/group-reasons/ja.ts';
import ko from './i18n/text/group-reasons/ko.ts';
import nb from './i18n/text/group-reasons/nb.ts';

export const groupReasonCopy = defineCopy('group.reasons', en, { ru, de, fr, es, zh, ja, ko, nb });
