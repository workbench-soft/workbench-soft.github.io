import { defineCopy, fill } from './i18n/define.ts';
import en from './i18n/text/light/en.ts';
import ru from './i18n/text/light/ru.ts';
import de from './i18n/text/light/de.ts';
import fr from './i18n/text/light/fr.ts';
import es from './i18n/text/light/es.ts';
import zh from './i18n/text/light/zh.ts';
import ja from './i18n/text/light/ja.ts';
import ko from './i18n/text/light/ko.ts';
import nb from './i18n/text/light/nb.ts';

// Names, library text and lesson text for the G10 light parts.
export const lightCopy = defineCopy('kinetic.light', en, { ru, de, fr, es, zh, ja, ko, nb });

type Optics = { light?: { mode: string; split?: number; focal?: number; burnTicks?: number } };

/** Library text with each part's own numbers filled in. */
export function lightDetails(parts: Record<string, Optics>, locale?: string): Record<string, string> {
  const detail: Record<string, string> = { ...lightCopy(locale).detail };
  for (const [kind, text] of Object.entries(detail)) {
    const light = parts[kind]?.light ?? { mode: '' };
    detail[kind] = fill(text, {
      split: light.split ?? '',
      focal: light.focal ?? '',
      seconds: light.burnTicks === undefined ? '' : light.burnTicks / 60,
    });
  }
  return detail;
}
