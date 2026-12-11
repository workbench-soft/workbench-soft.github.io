import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/link-labels/en.ts';
import ru from './i18n/text/link-labels/ru.ts';
import de from './i18n/text/link-labels/de.ts';
import fr from './i18n/text/link-labels/fr.ts';
import es from './i18n/text/link-labels/es.ts';
import zh from './i18n/text/link-labels/zh.ts';
import ja from './i18n/text/link-labels/ja.ts';
import ko from './i18n/text/link-labels/ko.ts';
import nb from './i18n/text/link-labels/nb.ts';

export const linkLabelCopy = defineCopy('link.labels', en, { ru, de, fr, es, zh, ja, ko, nb });
