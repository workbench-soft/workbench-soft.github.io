import { readdirSync, readFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import type { LanguagePack } from '../src/kinetic/i18n/pack-loaders.ts';
import { KINETIC_LANGS, type KineticLang } from '../src/kinetic/i18n/lang.ts';
import { registeredCatalogues } from '../src/kinetic/i18n/define.ts';

const src = join(import.meta.dirname, '../src');

const copyModules = () =>
  readdirSync(src, { recursive: true, encoding: 'utf8' })
    .filter((file) => /-copy[^/\\]*\.ts$/.test(file) && !file.endsWith('.test.ts'))
    .filter((file) => readFileSync(join(src, file), 'utf8').includes('defineCopy('))
    .map((file) => file.replaceAll('\\', '/'));

/** One import per folder, so the accessibility check can tell which modules run. */
const folders: Record<string, (name: string) => Promise<unknown>> = {
  'components/kinetic': (name) => import(`../src/components/kinetic/${name}-copy.ts`),
  kinetic: (name) => import(`../src/kinetic/${name}-copy.ts`),
  'kinetic/spatial': (name) => import(`../src/kinetic/spatial/${name}-copy.ts`),
  shared: (name) => import(`../src/shared/${name}-copy.ts`),
};

function load(path: string) {
  const folder = folders[posix.dirname(path)];
  if (!folder || !path.endsWith('-copy.ts')) throw new Error('No import covers the catalogue ' + path);
  return folder(posix.basename(path, '-copy.ts'));
}

/** Imports every catalogue module and groups the text by language. English stays in the code. */
export async function languagePacks(): Promise<Map<KineticLang, LanguagePack>> {
  await Promise.all(copyModules().map(load));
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
