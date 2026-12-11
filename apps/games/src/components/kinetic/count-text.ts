import { fill, pluralOf } from '../../kinetic/i18n/define.ts';
import type { KineticLang } from '../../kinetic/i18n/lang.ts';

/** Plural forms of one counted text; Russian uses all four, most languages repeat `other`. */
export type CountForms = { one: string; few: string; many: string; other: string };

/** Picks the form for `n` in `lang` and fills `{n}` plus any other values. */
export function countText(lang: KineticLang, n: number, forms: CountForms, vars: Record<string, string | number> = {}) {
  const rule = pluralOf(lang, n);
  const form = rule === 'one' || rule === 'few' || rule === 'many' ? forms[rule] : forms.other;
  return fill(form, { ...vars, n });
}
