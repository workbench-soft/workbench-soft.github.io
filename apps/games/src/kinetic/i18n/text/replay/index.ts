import type { KineticLang } from '../../lang.ts';
import type { ReplayLauncherText } from '../../../replay-launcher-copy.ts';
import type { ReplayPlaybackText } from '../../../replay-playback-copy.ts';
import type { ReplayStorageText } from '../../../replay-storage-copy.ts';
import type { ReplayStudioText } from '../../../replay-studio-copy.ts';
import ru from './ru.ts';
import ruLibrary from './ru-library.ts';
import de from './de.ts';
import deLibrary from './de-library.ts';
import fr from './fr.ts';
import frLibrary from './fr-library.ts';
import es from './es.ts';
import esLibrary from './es-library.ts';
import zh from './zh.ts';
import zhLibrary from './zh-library.ts';
import ja from './ja.ts';
import jaLibrary from './ja-library.ts';
import ko from './ko.ts';
import koLibrary from './ko-library.ts';
import nb from './nb.ts';
import nbLibrary from './nb-library.ts';

/** One language's text for the four replay catalogues. */
export type ReplayLangText = {
  launcher: ReplayLauncherText;
  playback: ReplayPlaybackText;
  storage: ReplayStorageText;
  studio: ReplayStudioText;
};
export type ReplayPlayerText = Pick<ReplayLangText, 'launcher' | 'playback'>;
export type ReplayLibraryText = Pick<ReplayLangText, 'storage' | 'studio'>;
type Other = Exclude<KineticLang, 'en'>;

const langs: Record<Other, ReplayLangText> = {
  ru: { ...ru, ...ruLibrary },
  de: { ...de, ...deLibrary },
  fr: { ...fr, ...frLibrary },
  es: { ...es, ...esLibrary },
  zh: { ...zh, ...zhLibrary },
  ja: { ...ja, ...jaLibrary },
  ko: { ...ko, ...koLibrary },
  nb: { ...nb, ...nbLibrary },
};

/** Every language but English for one replay catalogue. */
export function replayText<K extends keyof ReplayLangText>(part: K) {
  const entries = Object.entries(langs).map(([lang, text]) => [lang, text[part]]);
  return Object.fromEntries(entries) as Record<Other, ReplayLangText[K]>;
}
