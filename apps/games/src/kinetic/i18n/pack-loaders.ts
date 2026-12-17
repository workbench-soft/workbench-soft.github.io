import type { KineticLang } from './lang.ts';

/** Every catalogue of one language, by catalogue name. */
export type LanguagePack = Record<string, object>;

/**
 * Empty in the source, where each catalogue holds its 9 languages. The browser build
 * replaces this module with one loader per language: see scripts/kinetic-language-packs.ts.
 */
export const packLoaders: Partial<Record<KineticLang, () => Promise<{ default: LanguagePack }>>> = {};
