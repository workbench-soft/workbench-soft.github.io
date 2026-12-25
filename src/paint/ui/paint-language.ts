/** The languages Paint ships. Each copy catalog has the same keys. */
export const paintLanguages = ['en', 'ru', 'de', 'fr', 'es', 'zh', 'ja', 'ko', 'nb'] as const;
export type PaintLanguage = (typeof paintLanguages)[number];

// The static shell renders before the browser language is known, so it uses English.
export function browserLocale() {
  return typeof navigator === 'undefined' ? 'en' : navigator.language;
}

/** The shipped language of a locale. Localized parts carry it as `lang`, since the page is English. */
export function paintLanguage(locale = browserLocale()): PaintLanguage {
  const language = locale.toLowerCase().split(/[-_]/)[0];
  const key = language === 'no' ? 'nb' : language;
  return paintLanguages.find((shipped) => shipped === key) ?? 'en';
}
