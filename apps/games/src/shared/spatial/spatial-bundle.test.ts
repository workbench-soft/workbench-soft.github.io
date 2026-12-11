import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const games = join(import.meta.dirname, '../../..');
const sources = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? sources(join(dir, entry.name))
      : /\.(ts|tsx|astro)$/.test(entry.name) && !entry.name.endsWith('.test.ts')
        ? [join(dir, entry.name)]
        : [],
  );
const name = (file: string) => relative(games, file).replaceAll('\\', '/');
// Read the 2,838 modules once, at collection: three scans in the tests outran 5 s under load.
const texts = [...sources(join(games, 'src')), ...sources(join(games, 'worker'))].map(
  (file) => [name(file), readFileSync(file, 'utf8')] as const,
);
// Value imports of a module, `import type` lines left out.
const users = (needle: string) =>
  texts.flatMap(([file, text]) =>
    text
      .split('\n')
      .filter((line) => line.includes(needle) && !line.trim().startsWith('import type '))
      .map((line) => `${file}: ${line.trim()}`),
  );

describe('Rapier stays out of planar bundles', () => {
  it('loads the browser build only through the dynamic import in rapier-compat.ts', () => {
    expect(users("'@dimforge/rapier3d-deterministic-compat'")).toEqual([
      "src/shared/spatial/rapier-compat.ts: setRapierLoader(async () => (await import('@dimforge/rapier3d-deterministic-compat')).default);",
    ]);
  });

  it('loads the Worker build only through a dynamic import of rapier-workerd.ts', () => {
    expect(users("'@dimforge/rapier3d-deterministic'").map((line) => line.split(':')[0])).toEqual([
      'worker/rapier-workerd.ts',
    ]);
    expect(users('rapier-workerd.ts')).toEqual([
      "worker/rapier-workerd-loader.ts: setRapierLoader(async () => (await import('./rapier-workerd.ts')).default);",
    ]);
  });
});
