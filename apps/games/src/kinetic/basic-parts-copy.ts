import { libraryEntryCopy } from './library-entry-copy.ts';

const labels = {
  en: ['Basic parts', 'Show all parts', 'Start with familiar parts. Searching finds every part in the catalogue.'],
  ru: ['Базовые детали', 'Показать все детали', 'Начните со знакомых деталей. Поиск работает по всему каталогу.'],
  de: ['Grundbauteile', 'Alle Bauteile zeigen', 'Beginne mit bekannten Teilen. Die Suche erfasst den ganzen Katalog.'],
  fr: [
    'Pièces de base',
    'Voir toutes les pièces',
    'Commence par des pièces simples. La recherche couvre tout le catalogue.',
  ],
  es: ['Piezas básicas', 'Ver todas las piezas', 'Empieza con piezas conocidas. La búsqueda abarca todo el catálogo.'],
  zh: ['基础零件', '显示所有零件', '从熟悉的零件开始。搜索涵盖整个零件目录。'],
  ja: ['基本部品', 'すべての部品を表示', '身近な部品から始めよう。検索は全カタログが対象です。'],
  ko: ['기본 부품', '모든 부품 보기', '익숙한 부품부터 시작하세요. 검색은 전체 카탈로그를 대상으로 합니다.'],
  nb: ['Grunndeler', 'Vis alle deler', 'Start med kjente deler. Søk finner alle delene i katalogen.'],
} as const;

export function basicPartsCopy(locale?: string) {
  const { lang } = libraryEntryCopy(locale);
  const [basic, all, hint] = labels[lang];
  return { lang, basic, all, hint };
}
