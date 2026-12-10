import { defineCopy, fill } from './i18n/define.ts';
import en from './i18n/text/world-conditions/en.ts';
import ru from './i18n/text/world-conditions/ru.ts';
import de from './i18n/text/world-conditions/de.ts';
import fr from './i18n/text/world-conditions/fr.ts';
import es from './i18n/text/world-conditions/es.ts';
import zh from './i18n/text/world-conditions/zh.ts';
import ja from './i18n/text/world-conditions/ja.ts';
import ko from './i18n/text/world-conditions/ko.ts';
import nb from './i18n/text/world-conditions/nb.ts';
import { worldConditions } from '../shared/machine-world-conditions.ts';
import type { Level } from '../shared/machine-level-types.ts';

export const worldConditionsCopy = defineCopy('kinetic.world-conditions', en, { ru, de, fr, es, zh, ja, ko, nb });

/** One line such as "Gravity 0.4 g · Air density 2×", or nothing for default conditions. */
export function worldConditionsLine(level: Pick<Level, 'gravity' | 'airDensity'>, locale?: string) {
  const conditions = worldConditions(level);
  const copy = worldConditionsCopy(locale);
  const number = new Intl.NumberFormat(copy.lang, { maximumFractionDigits: 2 });
  const parts = [];
  if (conditions.gravity !== 1) parts.push(fill(copy.gravity, { value: number.format(conditions.gravity) }));
  if (conditions.airDensity !== 1) parts.push(fill(copy.air, { value: number.format(conditions.airDensity) }));
  return parts.length ? { label: copy.label, text: parts.join(' · '), lang: copy.lang } : undefined;
}
