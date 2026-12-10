import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/launcher-parts/en.ts';
import ru from './i18n/text/launcher-parts/ru.ts';
import de from './i18n/text/launcher-parts/de.ts';
import fr from './i18n/text/launcher-parts/fr.ts';
import es from './i18n/text/launcher-parts/es.ts';
import zh from './i18n/text/launcher-parts/zh.ts';
import ja from './i18n/text/launcher-parts/ja.ts';
import ko from './i18n/text/launcher-parts/ko.ts';
import nb from './i18n/text/launcher-parts/nb.ts';

// Names, inspector text and setting labels of the G02 launchers and G03 strikers.
export const launcherCopy = defineCopy('kinetic.launcher-parts', en, { ru, de, fr, es, zh, ja, ko, nb });

const LAUNCHER_DETAIL_KEYS = {
  cannon: 'cannonDetail',
  toyGun: 'toyGunDetail',
  springGlove: 'springGloveDetail',
  latchHammer: 'latchHammerDetail',
} as const;

/** Library text of each launcher and striker in one language. */
export function launcherDetails(locale?: string): Partial<Record<string, string>> {
  const copy = launcherCopy(locale);
  return Object.fromEntries(Object.entries(LAUNCHER_DETAIL_KEYS).map(([kind, key]) => [kind, copy[key]]));
}
