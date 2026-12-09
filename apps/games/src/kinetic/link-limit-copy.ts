import { libraryEntryCopy } from './library-entry-copy.ts';

const labels = {
  en: 'Links',
  ru: 'Связи',
  de: 'Verbindungen',
  fr: 'Liaisons',
  es: 'Conexiones',
  zh: '连接',
  ja: '接続',
  ko: '연결',
  nb: 'Koblinger',
} as const;

export function linkLimitCopy(locale?: string) {
  const { lang } = libraryEntryCopy(locale);
  return { lang, label: labels[lang] };
}
