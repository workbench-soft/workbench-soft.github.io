import { defineCopy } from './i18n/define.ts';
import { countText, type CountForms } from './i18n/count-text.ts';
import en from './i18n/text/custom-authoring/en.ts';
import ru from './i18n/text/custom-authoring/ru.ts';
import de from './i18n/text/custom-authoring/de.ts';
import fr from './i18n/text/custom-authoring/fr.ts';
import es from './i18n/text/custom-authoring/es.ts';
import zh from './i18n/text/custom-authoring/zh.ts';
import ja from './i18n/text/custom-authoring/ja.ts';
import ko from './i18n/text/custom-authoring/ko.ts';
import nb from './i18n/text/custom-authoring/nb.ts';

const resolve = defineCopy('custom.authoring', en, { ru, de, fr, es, zh, ja, ko, nb });

/** Text for the private mission draft editor and its status lines. `count` fills `{n}` in the plural form the language needs. */
export function customAuthoringCopy(locale?: string) {
  const text = resolve(locale);
  const count = (forms: CountForms, n: number, vars: Record<string, string | number> = {}) =>
    countText(text.lang, forms, n, vars);
  return { ...text, count };
}
