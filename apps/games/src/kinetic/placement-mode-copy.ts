import { libraryEntryCopy } from './library-entry-copy.ts';

const labels = {
  en: 'Keep adding the same type',
  ru: 'Продолжать добавлять детали этого типа',
  de: 'Weitere Bauteile desselben Typs platzieren',
  fr: 'Continuer à ajouter le même type de pièce',
  es: 'Seguir añadiendo el mismo tipo de pieza',
  zh: '连续添加相同类型的零件',
  ja: '同じ種類の部品を続けて配置',
  ko: '같은 종류의 부품 계속 배치',
  nb: 'Fortsett å plassere samme deltype',
} as const;

export function placementModeCopy(locale?: string) {
  const { lang } = libraryEntryCopy(locale);
  return { lang, repeat: labels[lang] };
}
