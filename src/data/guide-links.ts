import { locales, pathOf, tags, type Lang } from '../i18n/locales';

export const guideLocales = locales;

const guidePaths: Partial<Record<string, string>> = {
  'guitar-upscale': '/docs/guitarup-tuner/',
  'lumiere-player': '/docs/lumiere/',
  songfactory: '/docs/songfactory/',
  farnear: '/docs/farnear/',
  medpoisk: '/docs/medpoisk/',
  archon: '/docs/workspace/',
  paint: '/docs/paint/',
};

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
  const href = guidePaths[id];
  return href ? { href: `${pathOf(lang)}${href.slice(1)}`, label: guideLabels[lang], hreflang: tags[lang] } : undefined;
}
