import type { Lang } from '../../../i18n/locales';
import de from './de.json';
import en from './en.json';
import es from './es.json';
import fr from './fr.json';
import ja from './ja.json';
import ko from './ko.json';
import nb from './nb.json';
import ru from './ru.json';
import zh from './zh.json';
import entries from './entries.json';

export const technologyCopy: Record<Lang, typeof en> = { en, ru, de, fr, es, zh, ja, ko, nb };
export const technologyGroups = Object.entries(entries) as [
  keyof typeof entries,
  (typeof entries)[keyof typeof entries],
][];

export const technologyEntries = (lang: Lang, group: keyof typeof entries) =>
  entries[group].map((entry) => ({
    ...entry,
    description: technologyCopy[lang].entries[entry.id as keyof typeof en.entries],
  }));
