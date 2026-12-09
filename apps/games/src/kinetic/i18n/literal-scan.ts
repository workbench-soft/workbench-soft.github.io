import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

/** Folders and file names, relative to `apps/games`, that hold Kinetic text. */
const ROOTS: readonly [string, RegExp][] = [
  ['src/kinetic', /\.(ts|tsx)$/],
  ['src/components/kinetic', /\.(ts|tsx)$/],
  ['src/pages', /^(kinetic[^/]*|room)\.astro$/],
  ['src/shared', /^machine-[^/]*\.ts$/],
  ['worker', /^(machine|kinetic)-[^/]*\.ts$/],
];

/** Tests, fixtures and catalogue modules are exempt; the sync test covers catalogues. */
const EXEMPT = /(\.test\.tsx?|\.d\.ts|-fixtures?\.ts|test-support\.ts|test-context\.ts|-copy[^/]*\.ts|\/i18n\/.*)$/;

/** A capitalised literal of two or more words reads as English a person may see. */
const LITERAL = /(['"`])([A-Z][a-z]+(?:[ ,.’'’:;!?…-]+[A-Za-z][A-Za-z'’]*)+[.!?…:]?)\1/g;

export function countLiterals(source: string): number {
  return [...source.matchAll(LITERAL)].length;
}

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)],
  );
}

/** `{ "src/kinetic/foo.ts": 3 }` for each Kinetic file that holds English literals. */
export function scanLiterals(appRoot: string): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const [root, pattern] of ROOTS) {
    for (const file of walk(join(appRoot, root))) {
      const path = relative(appRoot, file).replaceAll('\\', '/');
      const name = path.slice(root.length + 1);
      if (!pattern.test(name) || EXEMPT.test(path)) continue;
      const count = countLiterals(readFileSync(file, 'utf8'));
      if (count > 0) counts[path] = count;
    }
  }
  return Object.fromEntries(Object.entries(counts).toSorted(([a], [b]) => a.localeCompare(b)));
}

/** Files whose count rose above the baseline, with both numbers. */
export function ratchetFailures(actual: Record<string, number>, baseline: Record<string, number>) {
  return Object.entries(actual)
    .filter(([path, count]) => count > (baseline[path] ?? 0))
    .map(([path, count]) => `${path}: ${count} English literals, baseline ${baseline[path] ?? 0}`);
}
