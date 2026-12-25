import { en, type RetouchCopy, type RetouchTool } from './retouch-copy-en';
import { de, fr, ru } from './retouch-copy-europe';
import { es, nb } from './retouch-copy-more';
import { ja, ko, zh } from './retouch-copy-asia';
import { browserLocale, paintLanguage } from './paint-language';

export type { RetouchCopy, RetouchTool };
export const retouchLocales = { en, ru, de, fr, es, zh, ja, ko, nb };

export function retouchCopy(locale = browserLocale()): RetouchCopy {
  return retouchLocales[paintLanguage(locale)];
}

/** The retouch settings follow the browser language; the older labels are English only. */
export function settingLabel({ id, label }: { id: string; label: string }, locale = browserLocale()) {
  return id === 'strength' || id === 'aligned' ? retouchCopy(locale)[id] : label;
}

/** The language of a localized setting, so a screen reader says it with the right voice. */
export function settingLanguage(id: string, locale = browserLocale()) {
  return id === 'strength' || id === 'aligned' ? paintLanguage(locale) : undefined;
}

/** The schema lists the tone values only, so the panel names them here. */
export function optionLabel(id: string, option: { value: string; label: string }, locale = browserLocale()) {
  const { tones } = retouchCopy(locale);
  return id === 'retouchTone' ? tones[option.value as keyof typeof tones] : option.label;
}

/** The localized name and hint of a retouch tool, or null for every other tool. */
export function retouchText(id: string, locale = browserLocale()) {
  const { tools } = retouchCopy(locale);
  return Object.hasOwn(tools, id) ? tools[id as RetouchTool] : null;
}
