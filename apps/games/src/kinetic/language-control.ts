import { h, render } from 'preact';
import { LanguageSettings } from '../components/kinetic/LanguageSettings.tsx';
import { isLang, type Lang } from '../shared/langs.ts';
import { applyDocumentLang, kineticLang } from './i18n/lang.ts';

/** Saves the choice where the Games site keeps it; false when storage is blocked. */
export function saveLanguage(lang: Lang): boolean {
  try {
    localStorage.setItem('wg-lang', lang);
    return true;
  } catch {
    return false;
  }
}

/** The reload target: the URL with `lang` set, so a blocked storage still switches. */
export function languageUrl(href: string, lang: Lang): string {
  const url = new URL(href);
  url.searchParams.set('lang', lang);
  return url.href;
}

/** The language from `?lang=`, which wins over the stored choice for this visit. */
export function urlLanguage(search: string): Lang | undefined {
  const value = new URLSearchParams(search).get('lang');
  return isLang(value) ? value : undefined;
}

/** Mounts the picker above the shortcut settings and sets the page language. */
export function bindLanguageSetting(reload = (href: string) => location.assign(href)) {
  const fromUrl = urlLanguage(location.search);
  if (fromUrl) saveLanguage(fromUrl);
  const lang = applyDocumentLang(fromUrl ?? kineticLang());
  const anchor = document.getElementById('shortcut-settings');
  if (!anchor?.parentElement) return lang;
  const mount = document.createElement('div');
  mount.id = 'language-settings';
  anchor.parentElement.insertBefore(mount, anchor);
  const onChange = (next: Lang) => {
    if (next === lang) return;
    saveLanguage(next);
    reload(languageUrl(location.href, next));
  };
  render(h(LanguageSettings, { lang, onChange }), mount);
  return lang;
}
