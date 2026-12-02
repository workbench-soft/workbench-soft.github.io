import type { Lang } from '../i18n/locales';

const guidePaths: Partial<Record<string, string>> = {
  'guitar-upscale': '/docs/guitarup-tuner/',
  'lumiere-player': '/docs/lumiere/',
  songfactory: '/docs/songfactory/',
  farnear: '/docs/farnear/',
  medpoisk: '/docs/medpoisk/',
  archon: '/docs/workspace/',
  paint: '/docs/paint/',
};

const labels: Record<Lang, string> = {
  en: 'Documentation',
  ru: 'Документация (английский)',
  de: 'Dokumentation (Englisch)',
  fr: 'Documentation (anglais)',
  es: 'Documentación (inglés)',
  zh: '文档（英语）',
  ja: 'ドキュメント（英語）',
  ko: '문서 (영어)',
  nb: 'Dokumentasjon (engelsk)',
};

export function guideLinkFor(id: string, lang: Lang = 'en') {
  const href = guidePaths[id];
  return href ? { href, label: labels[lang] } : undefined;
}
