import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/group-actions/en.ts';
import ru from './i18n/text/group-actions/ru.ts';
import de from './i18n/text/group-actions/de.ts';
import fr from './i18n/text/group-actions/fr.ts';
import es from './i18n/text/group-actions/es.ts';
import zh from './i18n/text/group-actions/zh.ts';
import ja from './i18n/text/group-actions/ja.ts';
import ko from './i18n/text/group-actions/ko.ts';
import nb from './i18n/text/group-actions/nb.ts';

export const groupActionCopy = defineCopy('group.actions', en, { ru, de, fr, es, zh, ja, ko, nb });
