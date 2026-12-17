import { countText as countForms, type CountForms } from '../../kinetic/i18n/count-text.ts';
import type { KineticLang } from '../../kinetic/i18n/lang.ts';

export type { CountForms };

/** Panel argument order for the one plural rule in `kinetic/i18n/count-text.ts`. */
export function countText(lang: KineticLang, n: number, forms: CountForms, vars: Record<string, string | number> = {}) {
  return countForms(lang, forms, n, vars);
}
