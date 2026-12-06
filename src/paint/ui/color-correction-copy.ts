import { en, type CorrectionCopy } from './color-correction-copy-en';
import { ru } from './color-correction-copy-ru';
import { de } from './color-correction-copy-de';
import { fr } from './color-correction-copy-fr';
import { es } from './color-correction-copy-es';
import { zh } from './color-correction-copy-zh';
import { ja } from './color-correction-copy-ja';
import { ko } from './color-correction-copy-ko';
import { nb } from './color-correction-copy-nb';

export const correctionLocales = { en, ru, de, fr, es, zh, ja, ko, nb };
export type CorrectionLabel = keyof CorrectionCopy;
export type { CorrectionCopy };

export function correctionCopy(locale = 'en'): CorrectionCopy {
  const language = locale.toLowerCase().split(/[-_]/)[0];
  const key = language === 'no' ? 'nb' : language;
  return Object.hasOwn(correctionLocales, key) ? correctionLocales[key as keyof typeof correctionLocales] : en;
}
