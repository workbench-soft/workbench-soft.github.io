import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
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
const loaders = Object.fromEntries(files.map((file) => [key(file), () => import(/* @vite-ignore */ file)]));

/** Modules named `*-copy` that copy machine parts, not text. */
const NOT_TEXT = new Set(['../clipboard-copy.ts', '../group-copy-selection.ts']);

/**
 * Text modules still on the older inline pattern. This list only shrinks:
 * each one moves to `defineCopy` with all 9 languages.
 */
const LEGACY = new Set<string>([
  '../basic-parts-copy.ts',
  '../empty-board-copy.ts',
  '../inspector-copy.ts',
  '../library-entry-copy.ts',
  '../library-options-copy.ts',
  '../offline-workshop-copy.ts',
  '../placement-mode-copy.ts',
  '../precise-copy.ts',
  '../quick-connection-copy.ts',
  '../replay-launcher-copy.ts',
  '../replay-playback-copy.ts',
  '../replay-storage-copy.ts',
  '../replay-studio-copy.ts',
  '../saved-groups-copy.ts',
  '../starter-build-copy.ts',
  '../starter-copy-asia.ts',
  '../starter-copy-europe.ts',
  '../starter-copy.ts',
  '../starter-hint-copy.ts',
  '../tutorial-copy-en.ts',
  '../tutorial-copy-ru.ts',
  '../tutorial-copy.ts',
  '../tutorial-guidance-copy.ts',
  '../view-controls-copy.ts',
]);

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
    await Promise.all(textModules.map((path) => loaders[path]!()));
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
