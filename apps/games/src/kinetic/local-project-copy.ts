import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/local-projects/en.ts';
import ru from './i18n/text/local-projects/ru.ts';
import de from './i18n/text/local-projects/de.ts';
import fr from './i18n/text/local-projects/fr.ts';
import es from './i18n/text/local-projects/es.ts';
import zh from './i18n/text/local-projects/zh.ts';
import ja from './i18n/text/local-projects/ja.ts';
import ko from './i18n/text/local-projects/ko.ts';
import nb from './i18n/text/local-projects/nb.ts';

export const localProjectCopy = defineCopy('local.projects', en, { ru, de, fr, es, zh, ja, ko, nb });
