import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/custom-run/en.ts';
import ru from './i18n/text/custom-run/ru.ts';
import de from './i18n/text/custom-run/de.ts';
import fr from './i18n/text/custom-run/fr.ts';
import es from './i18n/text/custom-run/es.ts';
import zh from './i18n/text/custom-run/zh.ts';
import ja from './i18n/text/custom-run/ja.ts';
import ko from './i18n/text/custom-run/ko.ts';
import nb from './i18n/text/custom-run/nb.ts';

// Test runs and automatic recovery of a custom-mission player attempt.
export const customRunCopy = defineCopy('custom.run', en, { ru, de, fr, es, zh, ja, ko, nb });
