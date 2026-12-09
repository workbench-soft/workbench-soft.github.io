import { isLang, LANGS, type Lang } from '../../shared/langs.ts';

export type KineticLang = Lang;
export const KINETIC_LANGS = LANGS;

function savedLang(): string | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage.getItem('wg-lang');
  } catch {
    return null;
  }
}

/** Maps any BCP 47 tag to a shipped language; Norwegian variants read Bokmål. */
export function langOf(locale: string | null | undefined): KineticLang | undefined {
  const prefix = (locale ?? '').toLowerCase().split(/[-_]/)[0] ?? '';
  const code = prefix === 'no' || prefix === 'nn' ? 'nb' : prefix;
  return isLang(code) ? code : undefined;
}

/**
 * The language Kinetic shows. An explicit locale wins, then the language the
 * person picked on the Games site, then the browser language, then English.
 */
export function kineticLang(locale?: string): KineticLang {
  if (locale !== undefined) return langOf(locale) ?? 'en';
  const browser = typeof navigator === 'undefined' ? undefined : navigator.language;
  return langOf(savedLang()) ?? langOf(browser) ?? 'en';
}

/** Keeps the document language in step, so screen readers use the right voice. */
export function applyDocumentLang(lang: KineticLang = kineticLang()) {
  if (typeof document !== 'undefined') document.documentElement.lang = lang;
  return lang;
}
