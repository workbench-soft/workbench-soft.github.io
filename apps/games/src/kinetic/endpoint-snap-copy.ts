import { libraryEntryCopy } from './library-entry-copy.ts';

const joined = {
  en: 'Ends aligned. Connect the parts to fasten them.',
  ru: 'Концы совмещены. Соедините детали, чтобы закрепить их.',
  de: 'Enden aufeinander ausgerichtet. Verbinde die Bauteile, um sie zu befestigen.',
  fr: 'Extrémités alignées. Reliez les pièces pour les fixer.',
  es: 'Extremos alineados. Conecta las piezas para fijarlas.',
  zh: '端点已对齐。连接零件即可固定。',
  ja: '端をそろえました。部品をつなぐと固定されます。',
  ko: '끝을 맞췄습니다. 부품을 연결하면 고정됩니다.',
  nb: 'Endene er justert. Koble delene for å feste dem.',
} as const;

export function endpointSnapCopy(locale?: string) {
  const { lang } = libraryEntryCopy(locale);
  return { lang, joined: joined[lang] };
}
