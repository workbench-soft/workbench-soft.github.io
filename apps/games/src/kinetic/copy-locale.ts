// The nine languages every new Kinetic string ships in.
export const KINETIC_LANGUAGES = ['en', 'ru', 'de', 'fr', 'es', 'zh', 'ja', 'ko', 'nb'] as const;
export type KineticLanguage = (typeof KINETIC_LANGUAGES)[number];

export function kineticLanguage(
  locale = typeof navigator === 'undefined' ? 'en' : navigator.language,
): KineticLanguage {
  const prefix = locale.toLowerCase().split('-')[0];
  const key = prefix === 'no' || prefix === 'nn' ? 'nb' : prefix;
  return (KINETIC_LANGUAGES as readonly string[]).includes(key) ? (key as KineticLanguage) : 'en';
}

export function pickCopy<T>(copy: Record<KineticLanguage, T>, locale?: string) {
  const lang = kineticLanguage(locale);
  return { lang, ...copy[lang] };
}
