import { kineticLang, showEnglish, type KineticLang } from './lang.ts';
import { packLoaders, type LanguagePack } from './pack-loaders.ts';

const packs: Partial<Record<KineticLang, LanguagePack>> = {};

/** The text of one catalogue from a loaded language file. */
export const packText = (lang: KineticLang, name: string): object | undefined => packs[lang]?.[name];

/**
 * Loads the language file of the page. It runs before the menu or the workshop is
 * imported, since some modules read their text while they load. Without the file the
 * whole page shows English, so the document language matches the text.
 */
export async function loadLanguagePack(lang: KineticLang = kineticLang(), loaders = packLoaders): Promise<void> {
  const load = loaders[lang];
  if (!load) return;
  try {
    packs[lang] = (await load()).default;
  } catch (error) {
    console.error('kinetic-language-unavailable', error);
    showEnglish();
  }
}
