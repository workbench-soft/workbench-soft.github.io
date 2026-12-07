import type { Lang } from '../../shared/protocol.ts';
import type { Key } from '../i18n.ts';
import de from './de.ts';
import es from './es.ts';
import fr from './fr.ts';
import ja from './ja.ts';
import ko from './ko.ts';
import { levels, type OwnKey } from './levels.ts';
import nb from './nb.ts';
import zh from './zh.ts';

/** Each language's labels: its own file plus the word level labels. */
export function allDicts(en: Record<OwnKey, string>, ru: Record<OwnKey, string>): Record<Lang, Record<Key, string>> {
  const own: Record<Lang, Record<OwnKey, string>> = { en, ru, de, fr, es, zh, ja, ko, nb };
  const entries = Object.entries(own).map(([lang, dict]) => [lang, { ...dict, ...levels[lang as Lang] }]);
  return Object.fromEntries(entries) as Record<Lang, Record<Key, string>>;
}
