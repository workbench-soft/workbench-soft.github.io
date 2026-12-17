import { en, type LiquifyCopy } from './liquify-copy-en';
import { de, fr, ru } from './liquify-copy-europe';
import { es, nb } from './liquify-copy-more';
import { ja, ko, zh } from './liquify-copy-asia';

export type { LiquifyCopy };
export const liquifyLocales = { en, ru, de, fr, es, zh, ja, ko, nb };

export function liquifyCopy(locale = 'en'): LiquifyCopy {
  const language = locale.toLowerCase().split(/[-_]/)[0];
  const key = language === 'no' ? 'nb' : language;
  return Object.hasOwn(liquifyLocales, key) ? liquifyLocales[key as keyof typeof liquifyLocales] : en;
}
