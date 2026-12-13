import { locales, pathOf, tags, type Lang } from '../i18n/locales';
import { guideSlugFor } from './guide-catalog';

export const guideLocales = locales;

export const guideLabels: Record<Lang, string> = {
  en: 'Documentation',
  ru: 'Документация',
  de: 'Dokumentation',
  fr: 'Documentation',
  es: 'Documentación',
  zh: '文档',
  ja: 'ドキュメント',
  ko: '문서',
  nb: 'Dokumentasjon',
};

export function guideLinkFor(id: string, lang: Lang = 'en') {
  const slug = guideSlugFor(id);
  return slug ? { href: `${pathOf(lang)}docs/${slug}/`, label: guideLabels[lang], hreflang: tags[lang] } : undefined;
}
