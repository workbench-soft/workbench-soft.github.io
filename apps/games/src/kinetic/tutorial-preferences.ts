import { browserStorage } from './library-preferences.ts';
import { kineticLang, langOf } from './i18n/lang.ts';
import type { TutorialLanguage } from './tutorial-types.ts';

const KEY = 'kinetic-tutorial-language-v1';

/** The guide language picked before, else the language Kinetic shows. */
export function tutorialLanguage(): TutorialLanguage {
  try {
    const saved = langOf(browserStorage()?.getItem(KEY));
    if (saved) return saved;
  } catch {
    // The guide remains usable when preference storage is unavailable.
  }
  return kineticLang();
}

export function rememberTutorialLanguage(language: TutorialLanguage) {
  try {
    browserStorage()?.setItem(KEY, language);
  } catch {
    // Language changes apply to this visit even without storage.
  }
}
