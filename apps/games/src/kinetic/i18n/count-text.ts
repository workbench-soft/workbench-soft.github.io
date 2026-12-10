import { fill, pluralOf } from './define.ts';
import type { KineticLang } from './lang.ts';

/** Plural forms of one counted text. Russian needs one, few and many; others reuse `other`. */
export type CountForms = { one: string; few: string; many: string; other: string };

export const forms = (one: string, other: string, few = other, many = other): CountForms => ({
  one,
  few,
  many,
  other,
});

/** Picks the plural form for `n` in `lang` and fills `{n}`. */
export function countText(lang: KineticLang, text: CountForms, n: number, vars: Record<string, string | number> = {}) {
  const rule = pluralOf(lang, n);
  const form = rule === 'one' || rule === 'few' || rule === 'many' ? text[rule] : text.other;
  return fill(form, { ...vars, n });
}
