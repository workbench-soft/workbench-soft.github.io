import { defineCopy, pluralOf } from './i18n/define.ts';

const outside = (one: string, other: string, few = other, many = other) => ({ one, few, many, other });

const catalogue = defineCopy(
  'offscreen',
  { limit: 'Build area edge', outside: outside('{n} item outside the view', '{n} items outside the view') },
  {
    ru: {
      limit: 'Граница рабочей области',
      outside: outside(
        '{n} объект за пределами вида',
        '{n} объекта за пределами вида',
        '{n} объекта за пределами вида',
        '{n} объектов за пределами вида',
      ),
    },
    de: {
      limit: 'Rand des Baubereichs',
      outside: outside('{n} Objekt außerhalb der Ansicht', '{n} Objekte außerhalb der Ansicht'),
    },
    fr: {
      limit: 'Limite de la zone de construction',
      outside: outside('{n} élément hors de la vue', '{n} éléments hors de la vue'),
    },
    es: {
      limit: 'Límite del área de construcción',
      outside: outside('{n} elemento fuera de la vista', '{n} elementos fuera de la vista'),
    },
    zh: { limit: '搭建区域边界', outside: outside('视图外有 {n} 个对象', '视图外有 {n} 个对象') },
    ja: {
      limit: '組み立てエリアの端',
      outside: outside('表示範囲の外に {n} 個あります', '表示範囲の外に {n} 個あります'),
    },
    ko: { limit: '조립 영역 경계', outside: outside('보기 밖에 항목 {n}개', '보기 밖에 항목 {n}개') },
    nb: {
      limit: 'Kant av byggeområdet',
      outside: outside('{n} element utenfor visningen', '{n} elementer utenfor visningen'),
    },
  },
);

export function offscreenCopy(locale?: string) {
  const copy = catalogue(locale);
  return {
    lang: copy.lang,
    limit: copy.limit,
    outside: (n: number) => {
      const rule = pluralOf(copy.lang, n);
      const form = rule === 'one' || rule === 'few' || rule === 'many' ? copy.outside[rule] : copy.outside.other;
      return form.replace('{n}', String(n));
    },
  };
}
