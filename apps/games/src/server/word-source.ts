import de from '../words/de.ts';
import en from '../words/en.ts';
import es from '../words/es.ts';
import fr from '../words/fr.ts';
import ja from '../words/ja.ts';
import ko from '../words/ko.ts';
import nb from '../words/nb.ts';
import ru from '../words/ru.ts';
import zh from '../words/zh.ts';
import { KIDS_WORDS } from '../words/kids.ts';
import { LANGS, type Lang, type Settings } from '../shared/protocol.ts';
import { parseCustomWords } from '../shared/words.ts';
import { sample, type Random } from './util.ts';
import { levelWords } from './word-levels.ts';

const raw: Record<Lang, string[]> = { en, ru, de, fr, es, zh, ja, ko, nb };
export const WORD_LISTS = Object.fromEntries(LANGS.map((l) => [l, [...new Set(raw[l])]])) as Record<Lang, string[]>;

/**
 * The words a game draws from: the host's list, plus the built in list unless the host turned it off.
 * Kids mode guess takes only the picture words, since each guess there is a tap on a picture.
 */
export function wordsFor(settings: Settings, kidsPictures = false): string[] {
  if (kidsPictures) return KIDS_WORDS[settings.wordLang];
  const custom = parseCustomWords(settings.customWords);
  if (settings.customOnly && custom.length >= 12) return custom;
  return [...new Set([...custom, ...WORD_LISTS[settings.wordLang]])];
}

/**
 * The 3 words the artist picks from, none used before in this game.
 * Medium and hard take the shared word pool when the word language has one.
 */
export function guessChoices(settings: Settings, used: readonly string[], random: Random): string[] {
  const custom = parseCustomWords(settings.customWords);
  const ownOnly = settings.customOnly && custom.length >= 12;
  if (!settings.kids && !ownOnly) {
    const leveled = levelWords(settings.wordLang, settings.difficulty, 3, used, custom, random);
    if (leveled?.length === 3) return leveled;
  }
  const words = wordsFor(settings, settings.kids);
  const fresh = words.filter((w) => !used.includes(w));
  return sample(fresh.length >= 3 ? fresh : words, 3, random);
}
