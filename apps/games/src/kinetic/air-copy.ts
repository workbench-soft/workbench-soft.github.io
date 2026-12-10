import { defineCopy, fill } from './i18n/define.ts';
import en from './i18n/text/air/en.ts';
import ru from './i18n/text/air/ru.ts';
import de from './i18n/text/air/de.ts';
import fr from './i18n/text/air/fr.ts';
import es from './i18n/text/air/es.ts';
import zh from './i18n/text/air/zh.ts';
import ja from './i18n/text/air/ja.ts';
import ko from './i18n/text/air/ko.ts';
import nb from './i18n/text/air/nb.ts';
import type { AirProfile } from '../shared/machine-air-profile.ts';

// Names, library text and lesson text for the G09 air parts.
export const airCopy = defineCopy('kinetic.air', en, { ru, de, fr, es, zh, ja, ko, nb });

/** The time each air part's library text names, in seconds. */
export function airSeconds(profile: AirProfile): number {
  if (profile.mode === 'bellows') return profile.puffTicks / 60;
  return (profile.mode === 'hot' ? profile.warmTicks : profile.boilTicks) / 60;
}

/** Library text with each part's own numbers filled in. */
export function airDetails(parts: Record<string, { air?: AirProfile }>, locale?: string): Record<string, string> {
  const detail: Record<string, string> = { ...airCopy(locale).detail };
  for (const [kind, text] of Object.entries(detail)) {
    const air = parts[kind]?.air;
    detail[kind] = fill(text, { seconds: air ? airSeconds(air) : '' });
  }
  return detail;
}
