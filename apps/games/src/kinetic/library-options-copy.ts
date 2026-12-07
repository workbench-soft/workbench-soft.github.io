import { libraryEntryCopy } from './library-entry-copy.ts';

const labels = {
  en: 'Filters and placement options',
  ru: 'Фильтры и настройки размещения',
  de: 'Filter und Platzierungsoptionen',
  fr: 'Filtres et options de placement',
  es: 'Filtros y opciones de colocación',
  zh: '筛选和放置选项',
  ja: '絞り込みと配置オプション',
  ko: '필터 및 배치 옵션',
  nb: 'Filtre og plasseringsvalg',
} as const;

export function libraryOptionsCopy(locale?: string) {
  const { lang } = libraryEntryCopy(locale);
  return { lang, options: labels[lang] };
}
