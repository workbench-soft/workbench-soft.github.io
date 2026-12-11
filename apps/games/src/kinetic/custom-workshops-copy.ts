import { defineCopy } from './i18n/define.ts';
import { countText, type CountForms } from './i18n/count-text.ts';
import en from './i18n/text/custom-workshops/en.ts';
import ru from './i18n/text/custom-workshops/ru.ts';
import de from './i18n/text/custom-workshops/de.ts';
import fr from './i18n/text/custom-workshops/fr.ts';
import es from './i18n/text/custom-workshops/es.ts';
import zh from './i18n/text/custom-workshops/zh.ts';
import ja from './i18n/text/custom-workshops/ja.ts';
import ko from './i18n/text/custom-workshops/ko.ts';
import nb from './i18n/text/custom-workshops/nb.ts';

const resolve = defineCopy('custom.workshops', en, { ru, de, fr, es, zh, ja, ko, nb });

/** Text for the workshop list and the read-only mission viewer. `count` fills `{n}` in the plural form the language needs. */
export function customWorkshopsCopy(locale?: string) {
  const text = resolve(locale);
  const count = (forms: CountForms, n: number, vars: Record<string, string | number> = {}) =>
    countText(text.lang, forms, n, vars);
  return { ...text, count };
}
