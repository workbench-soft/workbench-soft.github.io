import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/runner/en.ts';
import ru from './i18n/text/runner/ru.ts';
import de from './i18n/text/runner/de.ts';
import fr from './i18n/text/runner/fr.ts';
import es from './i18n/text/runner/es.ts';
import zh from './i18n/text/runner/zh.ts';
import ja from './i18n/text/runner/ja.ts';
import ko from './i18n/text/runner/ko.ts';
import nb from './i18n/text/runner/nb.ts';

// Names, library text and lesson text for the G07 belt runners.
export const runnerCopy = defineCopy('kinetic.runner', en, { ru, de, fr, es, zh, ja, ko, nb });
