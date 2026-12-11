import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/local-run/en.ts';
import ru from './i18n/text/local-run/ru.ts';
import de from './i18n/text/local-run/de.ts';
import fr from './i18n/text/local-run/fr.ts';
import es from './i18n/text/local-run/es.ts';
import zh from './i18n/text/local-run/zh.ts';
import ja from './i18n/text/local-run/ja.ts';
import ko from './i18n/text/local-run/ko.ts';
import nb from './i18n/text/local-run/nb.ts';

export const localRunCopy = defineCopy('local.run', en, { ru, de, fr, es, zh, ja, ko, nb });
