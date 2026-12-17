import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { LanguagePack } from '../src/kinetic/i18n/pack-loaders.ts';
import { KINETIC_LANGS, type KineticLang } from '../src/kinetic/i18n/lang.ts';
import { registeredCatalogues } from '../src/kinetic/i18n/define.ts';

const src = join(import.meta.dirname, '../src');

const copyModules = () =>
  readdirSync(src, { recursive: true, encoding: 'utf8' })
    .filter((file) => /-copy[^/\\]*\.ts$/.test(file) && !file.endsWith('.test.ts'))
    .map((file) => join(src, file))
    .filter((file) => readFileSync(file, 'utf8').includes('defineCopy('));

/** Imports every catalogue module and groups the text by language. English stays in the code. */
export async function languagePacks(): Promise<Map<KineticLang, LanguagePack>> {
  await Promise.all(copyModules().map((file) => import(pathToFileURL(file).href)));
  const catalogues = [...registeredCatalogues()] as [string, Record<KineticLang, object>][];
  return new Map(
    KINETIC_LANGS.filter((lang) => lang !== 'en').map((lang) => [
      lang,
      Object.fromEntries(catalogues.map(([name, catalogue]) => [name, catalogue[lang]])),
    ]),
  );
}

/** Part names of all languages for the library search. */
export const librarySearchNames = async () => (await import('../src/kinetic/i18n/search-names.ts')).default;
