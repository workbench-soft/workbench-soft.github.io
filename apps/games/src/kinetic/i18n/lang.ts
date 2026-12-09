import { isLang, LANGS, type Lang } from '../../shared/langs.ts';

export type KineticLang = Lang;
export const KINETIC_LANGS = LANGS;

// The Worker type-checks this module without DOM types, so read browser globals structurally.
type BrowserGlobals = {
  localStorage?: { getItem(key: string): string | null };
  document?: { documentElement: { lang: string } };
};
const browser = globalThis as BrowserGlobals;

function savedLang(): string | null {
  try {
    return browser.localStorage?.getItem('wg-lang') ?? null;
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
  const language = typeof navigator === 'undefined' ? undefined : navigator.language;
  return langOf(savedLang()) ?? langOf(language) ?? 'en';
}

/** Keeps the document language in step, so screen readers use the right voice. */
export function applyDocumentLang(lang: KineticLang = kineticLang()) {
  if (browser.document) browser.document.documentElement.lang = lang;
  return lang;
}
