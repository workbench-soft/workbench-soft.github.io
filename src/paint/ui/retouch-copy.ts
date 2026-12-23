import { en, type RetouchCopy, type RetouchTool } from './retouch-copy-en';
import { de, fr, ru } from './retouch-copy-europe';
import { es, nb } from './retouch-copy-more';
import { ja, ko, zh } from './retouch-copy-asia';

export type { RetouchCopy, RetouchTool };
export const retouchLocales = { en, ru, de, fr, es, zh, ja, ko, nb };

export function retouchCopy(locale = 'en'): RetouchCopy {
  const language = locale.toLowerCase().split(/[-_]/)[0];
  const key = language === 'no' ? 'nb' : language;
  return Object.hasOwn(retouchLocales, key) ? retouchLocales[key as keyof typeof retouchLocales] : en;
}

// The static shell renders before the browser language is known, so it uses English.
export function paletteLocale() {
  return typeof navigator === 'undefined' ? 'en' : navigator.language;
}

/** The retouch settings follow the browser language; the older labels are English only. */
export function settingLabel({ id, label }: { id: string; label: string }, locale = paletteLocale()) {
  return id === 'strength' || id === 'aligned' ? retouchCopy(locale)[id] : label;
}

/** The schema lists the tone values only, so the panel names them here. */
export function optionLabel(id: string, option: { value: string; label: string }, locale = paletteLocale()) {
  const { tones } = retouchCopy(locale);
  return id === 'retouchTone' ? tones[option.value as keyof typeof tones] : option.label;
}

/** The localized name and hint of a retouch tool, or null for every other tool. */
export function retouchText(id: string, locale = paletteLocale()) {
  const { tools } = retouchCopy(locale);
  return Object.hasOwn(tools, id) ? tools[id as RetouchTool] : null;
}
