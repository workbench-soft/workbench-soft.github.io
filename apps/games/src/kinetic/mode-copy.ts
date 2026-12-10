import { defineCopy } from './i18n/define.ts';
import { modesEn } from './i18n/modes-en.ts';
import { modesRu } from './i18n/modes-ru.ts';
import { modesDe } from './i18n/modes-de.ts';
import { modesFr } from './i18n/modes-fr.ts';
import { modesEs } from './i18n/modes-es.ts';
import { modesZh } from './i18n/modes-zh.ts';
import { modesJa } from './i18n/modes-ja.ts';
import { modesKo } from './i18n/modes-ko.ts';
import { modesNb } from './i18n/modes-nb.ts';

// Room game modes and the server's mode notice codes, in all 9 languages.
export const modeCopy = defineCopy('room-modes', modesEn, {
  ru: modesRu,
  de: modesDe,
  fr: modesFr,
  es: modesEs,
  zh: modesZh,
  ja: modesJa,
  ko: modesKo,
  nb: modesNb,
});
export type ModeText = ReturnType<typeof modeCopy>;
