import { browserStorage } from './library-preferences.ts';
import type { TutorialLanguage } from './tutorial-types.ts';

const KEY = 'kinetic-tutorial-language-v1';

export function tutorialLanguage(): TutorialLanguage {
  try {
    const saved = browserStorage()?.getItem(KEY);
    if (saved === 'en' || saved === 'ru') return saved;
  } catch {
    // The guide remains usable when preference storage is unavailable.
  }
  return navigator.language.toLowerCase().startsWith('ru') ? 'ru' : 'en';
}

export function rememberTutorialLanguage(language: TutorialLanguage) {
  try {
    browserStorage()?.setItem(KEY, language);
  } catch {
    // Language changes apply to this visit even without storage.
  }
}
