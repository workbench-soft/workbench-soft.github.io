import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/tool-hints/en.ts';
import ru from './i18n/text/tool-hints/ru.ts';
import de from './i18n/text/tool-hints/de.ts';
import fr from './i18n/text/tool-hints/fr.ts';
import es from './i18n/text/tool-hints/es.ts';
import zh from './i18n/text/tool-hints/zh.ts';
import ja from './i18n/text/tool-hints/ja.ts';
import ko from './i18n/text/tool-hints/ko.ts';
import nb from './i18n/text/tool-hints/nb.ts';

export const toolHintCopy = defineCopy('tool.hints', en, { ru, de, fr, es, zh, ja, ko, nb });
