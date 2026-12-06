import { en, type ScopeCopy } from './color-correction-scope-copy-en';
import { ru } from './color-correction-scope-copy-ru';
import { de } from './color-correction-scope-copy-de';
import { fr } from './color-correction-scope-copy-fr';
import { es } from './color-correction-scope-copy-es';
import { zh } from './color-correction-scope-copy-zh';
import { ja } from './color-correction-scope-copy-ja';
import { ko } from './color-correction-scope-copy-ko';
import { nb } from './color-correction-scope-copy-nb';

export type { ScopeCopy };
export const scopeLocales = { en, ru, de, fr, es, zh, ja, ko, nb };

export function scopeCopy(locale = 'en'): ScopeCopy {
  const language = locale.toLowerCase().split(/[-_]/)[0];
  const key = language === 'no' ? 'nb' : language;
  return Object.hasOwn(scopeLocales, key) ? scopeLocales[key as keyof typeof scopeLocales] : en;
}
