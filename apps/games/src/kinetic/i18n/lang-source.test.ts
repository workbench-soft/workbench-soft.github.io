import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

const root = new URL('../../../', import.meta.url);
// lang.ts owns the screen language; number input keeps the device's decimal separator.
const allowed = new Set(['src/kinetic/i18n/lang.ts', 'src/components/kinetic/ArrangeRotation.tsx']);

function sources(folder: string): string[] {
  return readdirSync(new URL(folder + '/', root), { recursive: true, encoding: 'utf8' })
    .map((name) => folder + '/' + name.replaceAll('\\', '/'))
    .filter((path) => /\.tsx?$/.test(path) && !/\.test\.tsx?$/.test(path));
}

it('reads the screen language through kineticLang, so the language picker reaches every screen', () => {
  const offenders = [...sources('src/kinetic'), ...sources('src/components/kinetic')]
    .filter((path) => !allowed.has(path))
    .filter((path) => /navigator\.language\b/.test(readFileSync(new URL(path, root), 'utf8')));
  expect(offenders).toEqual([]);
});
