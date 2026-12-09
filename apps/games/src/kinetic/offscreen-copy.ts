import { libraryEntryCopy } from './library-entry-copy.ts';

type Forms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };

const outside: Record<ReturnType<typeof libraryEntryCopy>['lang'], Forms> = {
  en: { one: '{n} item outside the view', other: '{n} items outside the view' },
  ru: {
    one: '{n} объект за пределами вида',
    few: '{n} объекта за пределами вида',
    many: '{n} объектов за пределами вида',
    other: '{n} объекта за пределами вида',
  },
  de: { one: '{n} Objekt außerhalb der Ansicht', other: '{n} Objekte außerhalb der Ansicht' },
  fr: { one: '{n} élément hors de la vue', other: '{n} éléments hors de la vue' },
  es: { one: '{n} elemento fuera de la vista', other: '{n} elementos fuera de la vista' },
  zh: { other: '视图外有 {n} 个对象' },
  ja: { other: '表示範囲の外に {n} 個あります' },
  ko: { other: '보기 밖에 항목 {n}개' },
  nb: { one: '{n} element utenfor visningen', other: '{n} elementer utenfor visningen' },
};

const limit = {
  en: 'Build area edge',
  ru: 'Граница рабочей области',
  de: 'Rand des Baubereichs',
  fr: 'Limite de la zone de construction',
  es: 'Límite del área de construcción',
  zh: '搭建区域边界',
  ja: '組み立てエリアの端',
  ko: '조립 영역 경계',
  nb: 'Kant av byggeområdet',
} as const;

export function offscreenCopy(locale?: string) {
  const { lang } = libraryEntryCopy(locale);
  const plural = new Intl.PluralRules(lang);
  return {
    lang,
    limit: limit[lang],
    outside: (n: number) => {
      const forms = outside[lang];
      return (forms[plural.select(n)] ?? forms.other).replace('{n}', String(n));
    },
  };
}
