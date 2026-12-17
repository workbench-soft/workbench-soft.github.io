import { isLang, LANGS, type Lang } from '../../shared/langs.ts';

export type KineticLang = Lang;
export const KINETIC_LANGS = LANGS;

// Shared modules also build for the Worker, which has no DOM types.
const page = globalThis as {
  localStorage?: { getItem(key: string): string | null };
  document?: { documentElement: { lang: string } };
  location?: { search: string };
};

/** `?lang=` on the page URL, so a link or a blocked storage still picks the language. */
let parsed: { search: string; lang: string | null } | undefined;
function urlLang(): string | null {
  const search = page.location?.search;
  if (search === undefined) return null;
  // Every copy lookup asks; the query string changes rarely, so it is parsed once per value.
  if (parsed?.search !== search) parsed = { search, lang: new URLSearchParams(search).get('lang') };
  return parsed.lang;
}

function savedLang(): string | null {
  try {
    return page.localStorage?.getItem('wg-lang') ?? null;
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

let english = false;
/** Keeps the whole page in English after the chosen language failed to load. */
export const showEnglish = (on = true) => {
  english = on;
};

/**
 * The language Kinetic shows. An explicit locale wins, then the URL language,
 * the Games site choice, the browser language and finally English.
 */
export function kineticLang(locale?: string): KineticLang {
  if (locale !== undefined) return langOf(locale) ?? 'en';
  return english ? 'en' : chosenLang();
}

/** The person's own choice, even while the page falls back to English. Links between pages carry it. */
export function chosenLang(): KineticLang {
  const browser = typeof navigator === 'undefined' ? undefined : navigator.language;
  return langOf(urlLang()) ?? langOf(savedLang()) ?? langOf(browser) ?? 'en';
}

/** Keeps the document language in step, so screen readers use the right voice. */
export function applyDocumentLang(lang: KineticLang = kineticLang()) {
  if (page.document) page.document.documentElement.lang = lang;
  return lang;
}
