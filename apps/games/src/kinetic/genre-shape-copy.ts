import { defineCopy } from './i18n/define.ts';
import type { InstanceParameter } from '../shared/machine-instance-parameters.ts';
import { launcherCopy } from './launcher-copy.ts';
import { parameterLabel } from './part-terms-copy.ts';
import en from './i18n/text/genre-shape/en.ts';
import ru from './i18n/text/genre-shape/ru.ts';
import de from './i18n/text/genre-shape/de.ts';
import fr from './i18n/text/genre-shape/fr.ts';
import es from './i18n/text/genre-shape/es.ts';
import zh from './i18n/text/genre-shape/zh.ts';
import ja from './i18n/text/genre-shape/ja.ts';
import ko from './i18n/text/genre-shape/ko.ts';
import nb from './i18n/text/genre-shape/nb.ts';

export const shapeCopy = defineCopy('kinetic.genre-shape', en, { ru, de, fr, es, zh, ja, ko, nb });

/** The translated label of a G13 shape parameter; other parameters keep their own label. */
export function settingLabel(parameter: InstanceParameter, locale?: string): string {
  if (parameter.key === 'size') return shapeCopy(locale).length;
  if (parameter.key === 'flip') return shapeCopy(locale).mirrored;
  if (parameter.key === 'launchSpeed' || parameter.key === 'launchAngle') return launcherCopy(locale)[parameter.key];
  return parameterLabel(parameter.key, locale) ?? parameter.label;
}
