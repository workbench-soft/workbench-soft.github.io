import { en, type PaletteCopy, type PaletteGroup, type PaletteTool } from './palette-copy-en';
import { de, fr, ru } from './palette-copy-europe';
import { es, nb } from './palette-copy-more';
import { ja, ko, zh } from './palette-copy-asia';
import { browserLocale, paintLanguage } from './paint-language';
import { liquifyCopy } from './liquify-copy';
import { retouchCopy, retouchText } from './retouch-copy';
import type { RetouchTool } from './retouch-copy-en';

export const paletteLocales: Record<ReturnType<typeof paintLanguage>, PaletteCopy> = {
  en,
  ru,
  de,
  fr,
  es,
  zh,
  ja,
  ko,
  nb,
};

export function paletteCopy(locale = browserLocale()) {
  return paletteLocales[paintLanguage(locale)];
}

/** The label and the hint of a palette tool. The retouch tools keep their own catalog. */
export function toolText(
  id: PaletteTool | RetouchTool | 'liquify',
  locale = browserLocale(),
): readonly [string, string] {
  if (id === 'liquify') return [liquifyCopy(locale).title, liquifyCopy(locale).title];
  return retouchText(id, locale) ?? paletteCopy(locale).tools[id as PaletteTool];
}

export function groupText(name: PaletteGroup | 'retouch', locale = browserLocale()) {
  return name === 'retouch' ? retouchCopy(locale).group : paletteCopy(locale).groups[name];
}
