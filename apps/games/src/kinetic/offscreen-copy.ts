import { defineCopy, fill, pluralOf } from './i18n/define.ts';
import type { KineticLang } from './i18n/lang.ts';

type Forms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };

/** Picks the plural form of a language for a count. */
const count =
  (lang: KineticLang, forms: Forms) =>
  (n: number): string =>
    fill(forms[pluralOf(lang, n)] ?? forms.other, { n });

export const offscreenCopy = defineCopy(
  'offscreen',
  {
    limit: 'Build area edge',
    outside: count('en', { one: '{n} item outside the view', other: '{n} items outside the view' }),
  },
  {
    ru: {
      limit: 'Граница рабочей области',
      outside: count('ru', {
        one: '{n} объект за пределами вида',
        few: '{n} объекта за пределами вида',
        many: '{n} объектов за пределами вида',
        other: '{n} объекта за пределами вида',
      }),
    },
    de: {
      limit: 'Rand des Baubereichs',
      outside: count('de', { one: '{n} Objekt außerhalb der Ansicht', other: '{n} Objekte außerhalb der Ansicht' }),
    },
    fr: {
      limit: 'Limite de la zone de construction',
      outside: count('fr', { one: '{n} élément hors de la vue', other: '{n} éléments hors de la vue' }),
    },
    es: {
      limit: 'Límite del área de construcción',
      outside: count('es', { one: '{n} elemento fuera de la vista', other: '{n} elementos fuera de la vista' }),
    },
    zh: { limit: '搭建区域边界', outside: count('zh', { other: '视图外有 {n} 个对象' }) },
    ja: { limit: '組み立てエリアの端', outside: count('ja', { other: '表示範囲の外に {n} 個あります' }) },
    ko: { limit: '조립 영역 경계', outside: count('ko', { other: '보기 밖에 항목 {n}개' }) },
    nb: {
      limit: 'Kant av byggeområdet',
      outside: count('nb', { one: '{n} element utenfor visningen', other: '{n} elementer utenfor visningen' }),
    },
  },
);
