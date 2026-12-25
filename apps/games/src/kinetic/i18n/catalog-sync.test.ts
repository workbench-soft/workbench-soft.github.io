import { readdirSync, readFileSync } from 'node:fs';
import { join, posix, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { compareCatalogue } from './catalogue-check.ts';
import { registeredCatalogues } from './define.ts';
import { KINETIC_LANGS } from './lang.ts';

const here = import.meta.dirname;
const copyFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? copyFiles(join(dir, entry.name))
      : /-copy[^/]*\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name)
        ? [join(dir, entry.name)]
        : [],
  );
const files = [...copyFiles(join(here, '..')), ...copyFiles(join(here, '../../components/kinetic'))];
const key = (file: string) => relative(here, file).replaceAll('\\', '/');
const sources = Object.fromEntries(files.map((file) => [key(file), readFileSync(file, 'utf8')]));

/** One import per folder, so a reader and the accessibility check can tell which modules run. */
const folders: Record<string, (name: string) => Promise<unknown>> = {
  '..': (name) => import(`../${name}-copy.ts`),
  '../spatial': (name) => import(`../spatial/${name}-copy.ts`),
  '../../components/kinetic': (name) => import(`../../components/kinetic/${name}-copy.ts`),
};
const load = (path: string) => {
  const folder = folders[posix.dirname(path)];
  if (!folder) throw new Error('Add the folder of ' + path + ' to folders');
  return folder(posix.basename(path, '-copy.ts'));
};

/** Modules named `*-copy` that copy machine parts, not text. */
const NOT_TEXT = new Set(['../clipboard-copy.ts', '../group-copy-selection.ts']);

/**
 * Text modules still on the older inline pattern. This list only shrinks:
 * each one moves to `defineCopy` with all 9 languages.
 */
const LEGACY = new Set<string>([]);

const textModules = Object.keys(sources).filter((path) => !NOT_TEXT.has(path));

describe('Kinetic catalogues', () => {
  it('build every text module through defineCopy', () => {
    const inline = textModules.filter((path) => !LEGACY.has(path) && !sources[path]!.includes('defineCopy('));
    expect(inline, 'Use defineCopy(name, en, { ru, de, fr, es, zh, ja, ko, nb })').toEqual([]);
  });

  it('keeps the legacy list to modules that still need moving', () => {
    const moved = [...LEGACY].filter((path) => !sources[path] || sources[path].includes('defineCopy('));
    expect(moved, 'Remove these from LEGACY').toEqual([]);
  });

  it('gives every language the shape and placeholders of English', async () => {
    await Promise.all(textModules.map(load));
    const failures = [...registeredCatalogues()].flatMap(([name, catalogue]) =>
      KINETIC_LANGS.flatMap((lang) =>
        compareCatalogue(lang, catalogue.en, catalogue[lang]).map((issue) => `${name} ${lang} ${issue}`),
      ),
    );
    expect(failures).toEqual([]);
  }, 60_000);

  it('keeps catalogue names unique', () => {
    const names = textModules.flatMap((path) =>
      [...sources[path]!.matchAll(/defineCopy\(\s*'([^']+)'/g)].map((m) => m[1]),
    );
    expect(names.filter((name, i) => names.indexOf(name) !== i)).toEqual([]);
  });
});
